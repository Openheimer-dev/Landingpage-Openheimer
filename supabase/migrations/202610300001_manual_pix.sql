-- No bank credentials or privileged application key are required.
create table public.portal_admins (user_id uuid primary key references auth.users(id));
alter table public.portal_admins enable row level security;
create function public.portal_admin() returns boolean language sql stable security definer set search_path = public as $$
 select exists(select 1 from portal_admins where user_id = auth.uid())
$$;
create table public.pix_settings (
 id boolean primary key default true check(id), pix_key text not null check(length(pix_key) between 3 and 140),
 key_type text not null check(key_type in ('email','phone','cpf','random')), recipient text not null,
 legal_guardian_confirmed boolean not null check(legal_guardian_confirmed), updated_at timestamptz not null default now()
);
alter table public.pix_settings enable row level security;
create policy admin_settings on public.pix_settings for all to authenticated using(public.portal_admin()) with check(public.portal_admin());
create table public.client_orders (
 id uuid primary key default gen_random_uuid(), customer_id uuid not null references auth.users(id),
 name text not null check(length(name) between 2 and 120), email text not null,
 plan text not null check(plan in ('essencial','premium')), duration integer not null check(duration in (1,2,3)),
 initial_cents integer not null check(initial_cents > 0), monthly_cents integer not null default 0,
 free_months integer not null default 0, source text not null check(source in ('website','whatsapp')),
 order_status text not null default 'pending_payment' check(order_status in ('draft','pending_payment','awaiting_review','paid','cancelled','refunded')),
 payment_status text not null default 'pending' check(payment_status in ('pending','reported_by_customer','under_review','confirmed_manual','rejected','refunded')),
 access_status text not null default 'not_invited' check(access_status in ('not_invited','invited','active','suspended','revoked')),
 contractual_ok boolean not null default false, created_at timestamptz not null default now(), consent_at timestamptz not null default now()
);
alter table public.client_orders enable row level security;
create policy read_orders on public.client_orders for select to authenticated using(customer_id = auth.uid() or public.portal_admin());
create table public.payment_reviews (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.client_orders(id),
 actor uuid not null references auth.users(id), decision text not null, amount_cents integer,
 payment_date date, reference text, notes text not null default '', created_at timestamptz not null default now()
);
create unique index single_confirmation on public.payment_reviews(order_id) where decision = 'confirmed_manual';
alter table public.payment_reviews enable row level security;
create policy admin_reviews on public.payment_reviews for select to authenticated using(public.portal_admin());
create table public.portal_audit (
 id bigint generated always as identity primary key, order_id uuid references public.client_orders(id),
 actor uuid not null, event text not null, created_at timestamptz not null default now()
);
alter table public.portal_audit enable row level security;
create policy admin_audit on public.portal_audit for select to authenticated using(public.portal_admin());
-- Future installments are separate obligations, never settled by the setup payment.
create table public.saas_installments (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.client_orders(id),
 installment_number integer not null, amount_cents integer not null check(amount_cents > 0), due_date date,
 status text not null default 'pending' check(status in ('pending','under_review','confirmed_manual','rejected','refunded')),
 unique(order_id, installment_number)
);
alter table public.saas_installments enable row level security;
create policy read_installments on public.saas_installments for select to authenticated using(exists(
 select 1 from public.client_orders o where o.id = order_id and (o.customer_id = auth.uid() or public.portal_admin())
));
create function public.create_client_order(p_name text, p_plan text, p_duration integer, p_consent boolean,
 p_customer uuid default null, p_source text default 'website') returns uuid
language plpgsql security definer set search_path = public as $$
declare customer uuid := coalesce(p_customer,auth.uid()); new_id uuid; contact_email text; initial integer; monthly integer;
begin
 if auth.uid() is null or not p_consent or p_consent is null then raise exception 'Autenticação e aceite necessários'; end if;
 if customer <> auth.uid() and not portal_admin() then raise exception 'Sem permissão'; end if;
 if p_source = 'whatsapp' and not portal_admin() then raise exception 'Sem permissão'; end if;
 if p_plan not in ('essencial','premium') or p_duration not in (1,2,3) then raise exception 'Plano ou prazo inválido'; end if;
 select email into contact_email from auth.users where id = customer;
 if contact_email is null then raise exception 'Cliente não encontrado'; end if;
 initial := case when p_plan='premium' then 79900 when p_duration=1 then 68000 when p_duration=2 then 99000 else 129000 end;
 monthly := case when p_plan <> 'premium' then 0 when p_duration=1 then 4999 when p_duration=2 then 4499 else 3999 end;
 insert into client_orders(customer_id,name,email,plan,duration,initial_cents,monthly_cents,free_months,source)
 values(customer,trim(p_name),contact_email,p_plan,p_duration,initial,monthly,case when p_plan='premium' then 1 else 0 end,p_source) returning id into new_id;
 if p_plan='premium' then
 insert into saas_installments(order_id,installment_number,amount_cents) select new_id,n,monthly from generate_series(2,p_duration*12) n;
 end if;
 insert into portal_audit(order_id,actor,event) values(new_id,auth.uid(),'order_created');
 return new_id;
end $$;
create function public.order_pix(p_order uuid) returns table(pix_key text, key_type text, recipient text)
language sql security definer set search_path = public as $$
 select s.pix_key,s.key_type,s.recipient from pix_settings s where s.legal_guardian_confirmed and exists(
 select 1 from client_orders o where o.id=p_order and (o.customer_id=auth.uid() or portal_admin()))
$$;
create function public.transition_order(p_order uuid, p_action text, p_notes text default '', p_amount integer default null,
 p_date date default null, p_reference text default null, p_checked boolean default false, p_contract boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare o client_orders;
begin
 select * into o from client_orders where id=p_order for update;
 if not found or auth.uid() is null or (o.customer_id <> auth.uid() and not portal_admin()) then raise exception 'Pedido indisponível'; end if;
 if p_action='report' then
 if o.customer_id <> auth.uid() or o.order_status not in ('pending_payment','awaiting_review') or o.payment_status not in ('pending','rejected') then raise exception 'Estado inválido'; end if;
 update client_orders set payment_status='reported_by_customer',order_status='awaiting_review' where id=p_order;
 elsif p_action='activate' then
 if o.customer_id <> auth.uid() or o.access_status <> 'invited' or o.payment_status <> 'confirmed_manual' or not o.contractual_ok then raise exception 'Convite indisponível'; end if;
 update client_orders set access_status='active' where id=p_order;
 else
 if not portal_admin() then raise exception 'Administrador necessário'; end if;
 if p_action in ('confirm','reject','review') then
 if o.order_status not in ('pending_payment','awaiting_review') or o.payment_status='confirmed_manual' then raise exception 'Estado inválido ou já confirmado'; end if;
 if p_action='confirm' then
 if not coalesce(p_checked,false) or p_amount is distinct from o.initial_cents or p_date is null or p_date > (now() at time zone 'America/Sao_Paulo')::date or p_date < (o.created_at at time zone 'America/Sao_Paulo')::date then raise exception 'Confira pedido, recebimento no Nubank, valor e data'; end if;
 insert into payment_reviews(order_id,actor,decision,amount_cents,payment_date,reference,notes) values(p_order,auth.uid(),'confirmed_manual',p_amount,p_date,nullif(trim(p_reference),''),left(p_notes,2000));
 update client_orders set payment_status='confirmed_manual',order_status='paid' where id=p_order;
 elsif p_action='reject' then
 if length(trim(p_notes))=0 then raise exception 'Informe o motivo'; end if;
 insert into payment_reviews(order_id,actor,decision,notes) values(p_order,auth.uid(),'rejected',left(p_notes,2000));
 update client_orders set payment_status='rejected',order_status='pending_payment' where id=p_order;
 else
 update client_orders set payment_status='under_review',order_status='awaiting_review' where id=p_order;
 end if;
 elsif p_action='invite' then
 if o.payment_status <> 'confirmed_manual' or o.order_status <> 'paid' or o.access_status <> 'not_invited' or not coalesce(p_contract,false) then raise exception 'Pagamento e requisitos contratuais necessários'; end if;
 update client_orders set contractual_ok=true,access_status='invited' where id=p_order;
 else raise exception 'Ação inválida'; end if;
 end if;
 insert into portal_audit(order_id,actor,event) values(p_order,auth.uid(),p_action);
end $$;
-- No direct financial writes: all mutations go through checked transactional functions.
revoke all on public.client_orders,public.payment_reviews,public.portal_audit,public.saas_installments,public.portal_admins from anon,authenticated;
grant select on public.client_orders,public.payment_reviews,public.portal_audit,public.saas_installments to authenticated;
grant select,insert,update on public.pix_settings to authenticated;
revoke all on function public.portal_admin(),public.create_client_order(text,text,integer,boolean,uuid,text),public.order_pix(uuid),public.transition_order(uuid,text,text,integer,date,text,boolean,boolean) from public,anon;
grant execute on function public.portal_admin(),public.create_client_order(text,text,integer,boolean,uuid,text),public.order_pix(uuid),public.transition_order(uuid,text,text,integer,date,text,boolean,boolean) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('pix-receipts','pix-receipts',false,5242880,array['application/pdf','image/jpeg','image/png']);
create policy receipt_read on storage.objects for select to authenticated using(bucket_id='pix-receipts' and exists(
 select 1 from public.client_orders o where o.id::text=split_part(storage.objects.name,'/',1) and (o.customer_id=auth.uid() or public.portal_admin())
));
create policy receipt_upload on storage.objects for insert to authenticated with check(bucket_id='pix-receipts' and exists(
 select 1 from public.client_orders o where o.id::text=split_part(storage.objects.name,'/',1) and o.customer_id=auth.uid() and o.order_status in ('pending_payment','awaiting_review')
));
