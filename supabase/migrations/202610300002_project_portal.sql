-- Initial migration for a NEW, exclusive project. No financial tables.
create table public.project_admins(user_id uuid primary key references auth.users(id));
alter table public.project_admins enable row level security;
create function public.is_project_admin() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from project_admins where user_id=auth.uid())
$$;
create table public.project_clients(
 id uuid primary key default gen_random_uuid(), user_id uuid unique references auth.users(id),
 name text not null check(length(trim(name)) between 2 and 120),
 email text unique not null check(email=lower(trim(email)) and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 enabled boolean not null default true, created_at timestamptz not null default now()
);
create function public.can_read_client(client uuid) returns boolean language sql stable security definer set search_path=public as $$
 select is_project_admin() or exists(select 1 from project_clients c where c.id=client and c.user_id=auth.uid() and c.enabled)
$$;
create table public.client_projects(
 id uuid primary key default gen_random_uuid(), client_id uuid not null references public.project_clients(id),
 name text not null check(length(trim(name)) between 2 and 180), description text not null default '' check(length(description)<=5000),
 status text not null default 'planned' check(status in ('planned','in_progress','paused','completed')),
 delivery_date date, preview_url text check(preview_url is null or preview_url ~ '^https://[^[:space:]]+$'),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.project_steps(
 id uuid primary key default gen_random_uuid(),project_id uuid not null references public.client_projects(id),
 position integer not null check(position between 1 and 6), name text not null,
 status text not null default 'pending' check(status in ('pending','in_progress','completed')),
 unique(project_id,position)
);
create table public.project_updates(
 id uuid primary key default gen_random_uuid(),project_id uuid not null references public.client_projects(id),
 body text not null check(length(trim(body)) between 1 and 5000),author uuid not null references auth.users(id),created_at timestamptz not null default now()
);
alter table public.project_clients enable row level security;
alter table public.client_projects enable row level security;
alter table public.project_steps enable row level security;
alter table public.project_updates enable row level security;
create policy clients_read on public.project_clients for select to authenticated using(public.can_read_client(id));
create policy projects_read on public.client_projects for select to authenticated using(public.can_read_client(client_id));
create policy steps_read on public.project_steps for select to authenticated using(exists(select 1 from public.client_projects p where p.id=project_id and public.can_read_client(p.client_id)));
create policy updates_read on public.project_updates for select to authenticated using(exists(select 1 from public.client_projects p where p.id=project_id and public.can_read_client(p.client_id)));
-- Binding is based on the email verified by Auth, never a value from the browser.
create function public.bind_project_client() returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'Login necessário'; end if;
 update project_clients c set user_id=auth.uid() where c.user_id is null and c.enabled and exists(
 select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and lower(u.email)=c.email);
end $$;
create function public.manage_project_client(p_name text,p_email text,p_id uuid default null,p_enabled boolean default true) returns uuid language plpgsql security definer set search_path=public as $$
declare result uuid;
begin
 if not is_project_admin() then raise exception 'Sem permissão'; end if;
 if p_id is null then
 insert into project_clients(name,email) values(trim(p_name),lower(trim(p_email))) returning id into result;
 else
 -- Email is immutable once registered: changing it could transfer access to another person.
 update project_clients set name=trim(p_name),enabled=p_enabled where id=p_id returning id into result;
 end if;
 if result is null then raise exception 'Cliente não encontrado'; end if;
 return result;
end $$;
create function public.save_client_project(p_client uuid,p_name text,p_description text,p_status text,p_delivery date default null,p_preview text default null,p_id uuid default null)
returns uuid language plpgsql security definer set search_path=public as $$
declare result uuid;
begin
 if not is_project_admin() then raise exception 'Sem permissão'; end if;
 if p_status='completed' and (p_id is null or exists(select 1 from project_steps where project_id=p_id and status<>'completed')) then raise exception 'Conclua todas as etapas antes de entregar'; end if;
 if p_id is null then
 insert into client_projects(client_id,name,description,status,delivery_date,preview_url) values(p_client,trim(p_name),p_description,p_status,p_delivery,nullif(trim(p_preview),'')) returning id into result;
 insert into project_steps(project_id,position,name) select result,ordinality,name from unnest(array['Briefing','Planejamento','Design','Desenvolvimento','Testes','Publicação e entrega']) with ordinality as t(name,ordinality);
 else
 perform 1 from client_projects where id=p_id for update;
 -- Check again under the project lock, shared with stage updates.
 if p_status='completed' and exists(select 1 from project_steps where project_id=p_id and status<>'completed') then raise exception 'Há etapas pendentes'; end if;
 update client_projects set client_id=p_client,name=trim(p_name),description=p_description,status=p_status,delivery_date=p_delivery,preview_url=nullif(trim(p_preview),''),updated_at=now() where id=p_id returning id into result;
 end if;
 if result is null then raise exception 'Projeto não encontrado'; end if;
 return result;
end $$;
create function public.set_project_step(p_step uuid,p_status text) returns void language plpgsql security definer set search_path=public as $$
declare project uuid;
begin
 if not is_project_admin() then raise exception 'Sem permissão'; end if;
 select project_id into project from project_steps where id=p_step;
 if project is null then raise exception 'Etapa não encontrada'; end if;
 perform 1 from client_projects where id=project for update;
 update project_steps set status=p_status where id=p_step;
 update client_projects set updated_at=now(),status=case when status='completed' and p_status<>'completed' then 'in_progress' else status end where id=project;
end $$;
create function public.add_project_update(p_project uuid,p_body text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_project_admin() then raise exception 'Sem permissão'; end if;
 insert into project_updates(project_id,body,author) values(p_project,trim(p_body),auth.uid());
 update client_projects set updated_at=now() where id=p_project;
end $$;
revoke all on public.project_admins,public.project_clients,public.client_projects,public.project_steps,public.project_updates from anon,authenticated;
grant select on public.project_clients,public.client_projects,public.project_steps,public.project_updates to authenticated;
revoke all on function public.is_project_admin(),public.can_read_client(uuid),public.bind_project_client(),public.manage_project_client(text,text,uuid,boolean),public.save_client_project(uuid,text,text,text,date,text,uuid),public.set_project_step(uuid,text),public.add_project_update(uuid,text) from public,anon;
grant execute on function public.is_project_admin(),public.can_read_client(uuid),public.bind_project_client(),public.manage_project_client(text,text,uuid,boolean),public.save_client_project(uuid,text,text,text,date,text,uuid),public.set_project_step(uuid,text),public.add_project_update(uuid,text) to authenticated;
