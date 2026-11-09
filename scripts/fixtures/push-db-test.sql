DO $test$
DECLARE a uuid:='c2e33cca-8aff-4c77-9e5b-4e7efa793fe0';b uuid:='e1081b0e-95ff-4f50-b67e-f40c8aad1855';s uuid;r uuid;n integer;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM saas_tenants WHERE id=a AND trade_name LIKE 'TESTE%') THEN RAISE EXCEPTION 'TEST tenant required'; END IF;
 BEGIN
 INSERT INTO saas_push_subscriptions(tenant_id,user_id,endpoint,p256dh,auth,morning) VALUES(a,'fixture-only','https://fcm.googleapis.com/fcm/send/fixture-only','fixture','fixture',true) RETURNING id INTO s;
 INSERT INTO saas_operational_reports(tenant_id,day,kind,payload) VALUES(a,'2099-01-02','briefing','{"fixture":true}') RETURNING id INTO r;
 BEGIN
 INSERT INTO saas_push_deliveries(tenant_id,report_id,subscription_id) VALUES(b,r,s);
 RAISE EXCEPTION 'Cross-tenant delivery accepted';
 EXCEPTION WHEN foreign_key_violation THEN NULL;
 END;
 INSERT INTO saas_push_deliveries(tenant_id,report_id,subscription_id) VALUES(a,r,s) ON CONFLICT(report_id,subscription_id) DO NOTHING;
 INSERT INTO saas_push_deliveries(tenant_id,report_id,subscription_id) VALUES(a,r,s) ON CONFLICT(report_id,subscription_id) DO NOTHING;
 SELECT count(*) INTO n FROM saas_push_deliveries WHERE report_id=r AND subscription_id=s;
 IF n<>1 THEN RAISE EXCEPTION 'Duplicate notification delivery accepted'; END IF;
 RAISE EXCEPTION SQLSTATE 'P9999' USING MESSAGE='rollback_fixture';
 EXCEPTION WHEN SQLSTATE 'P9999' THEN NULL;
 END;
END $test$;
