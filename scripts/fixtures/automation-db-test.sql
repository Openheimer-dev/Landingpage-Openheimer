DO $test$
DECLARE
 a uuid := 'c2e33cca-8aff-4c77-9e5b-4e7efa793fe0';
 b uuid := 'e1081b0e-95ff-4f50-b67e-f40c8aad1855';
 prof uuid; customer uuid; request uuid:=gen_random_uuid(); n integer;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM saas_tenants WHERE id=a AND trade_name LIKE 'TESTE%') OR NOT EXISTS(SELECT 1 FROM saas_tenants WHERE id=b AND trade_name LIKE 'TESTE%') THEN RAISE EXCEPTION 'Test tenants required'; END IF;
 BEGIN
  SELECT id INTO prof FROM saas_professionals WHERE tenant_id=a LIMIT 1;
  INSERT INTO saas_customers(tenant_id,name,phone) VALUES(a,'AUTOMATION FIXTURE ONLY','0000000000') RETURNING id INTO customer;
  INSERT INTO saas_professional_shifts(tenant_id,professional_id,weekday,start_minute,end_minute,lunch_start,lunch_end) VALUES(a,prof,1,540,1080,720,780) ON CONFLICT(tenant_id,professional_id,weekday) DO UPDATE SET start_minute=540,end_minute=1080,lunch_start=720,lunch_end=780;
  BEGIN
   INSERT INTO saas_professional_shifts(tenant_id,professional_id,weekday,start_minute,end_minute) VALUES(b,prof,1,540,1080);
   RAISE EXCEPTION 'Cross-tenant professional was accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
  BEGIN
   INSERT INTO saas_marketing_consents(tenant_id,customer_id,given,evidence,actor_id) VALUES(b,customer,true,'Fixture','fixture');
   RAISE EXCEPTION 'Cross-tenant customer was accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
  BEGIN
   INSERT INTO saas_financial_entries(tenant_id,request_id,direction,description,category,amount_cents,currency,day,actor_id) VALUES(a,gen_random_uuid(),'income','Invalid','test',-1,'BRL',CURRENT_DATE,'fixture');
   RAISE EXCEPTION 'Negative ledger amount was accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  INSERT INTO saas_financial_entries(tenant_id,request_id,direction,description,category,amount_cents,currency,day,actor_id) VALUES(a,request,'income','Fixture pending','test',1000,'BRL',CURRENT_DATE,'fixture') ON CONFLICT(tenant_id,request_id) DO NOTHING;
  INSERT INTO saas_financial_entries(tenant_id,request_id,direction,description,category,amount_cents,currency,day,actor_id) VALUES(a,request,'income','Fixture pending','test',1000,'BRL',CURRENT_DATE,'fixture') ON CONFLICT(tenant_id,request_id) DO NOTHING;
  SELECT count(*) INTO n FROM saas_financial_entries WHERE tenant_id=a AND request_id=request;
  IF n<>1 THEN RAISE EXCEPTION 'Idempotency failed'; END IF;
  UPDATE saas_financial_entries SET status='settled' WHERE tenant_id=a AND request_id=request AND status='pending';
  IF NOT EXISTS(SELECT 1 FROM saas_financial_entries WHERE tenant_id=a AND request_id=request AND status='settled') THEN RAISE EXCEPTION 'Settlement persistence failed'; END IF;
  INSERT INTO saas_operational_reports(tenant_id,day,kind,payload) VALUES(a,'2099-01-01','briefing','{"fixture":true}') ON CONFLICT(tenant_id,day,kind) DO NOTHING;
  INSERT INTO saas_operational_reports(tenant_id,day,kind,payload) VALUES(a,'2099-01-01','briefing','{"fixture":false}') ON CONFLICT(tenant_id,day,kind) DO NOTHING;
  IF NOT EXISTS(SELECT 1 FROM saas_operational_reports WHERE tenant_id=a AND day='2099-01-01' AND kind='briefing' AND payload='{"fixture":true}') THEN RAISE EXCEPTION 'Snapshot immutability failed'; END IF;
  RAISE EXCEPTION SQLSTATE 'P9999' USING MESSAGE='rollback_fixture';
 EXCEPTION WHEN SQLSTATE 'P9999' THEN NULL;
 END;
END $test$;
