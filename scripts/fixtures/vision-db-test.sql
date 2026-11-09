DO $$ DECLARE client uuid; company uuid; other uuid; item uuid; staff uuid; booking uuid; product uuid; sale uuid; variant uuid; n integer; niche text; BEGIN
SELECT id INTO client FROM openpage_clients WHERE email='migkkja@gmail.com' LIMIT 1;
IF client IS NULL THEN RAISE EXCEPTION 'Authorized test client missing'; END IF;
FOREACH niche IN ARRAY ARRAY['coffee_shop','restaurant','clothing_store','barbershop','dentist','clinic'] LOOP
INSERT INTO saas_tenants(client_id,slug,business_type,trade_name,status) VALUES(client,'vision-validation-'||gen_random_uuid(),niche,'Fixture Vision UI','testing') RETURNING id INTO company;
IF niche IN ('barbershop','dentist','clinic') THEN
INSERT INTO saas_services(tenant_id,name,category,price_cents,duration_minutes,buffer_minutes) VALUES(company,'Fixture service','Fixture',5000,30,10) RETURNING id INTO item;
INSERT INTO saas_professionals(tenant_id,name,role_title) VALUES(company,'Fixture professional','Fixture') RETURNING id INTO staff;
INSERT INTO saas_appointments(tenant_id,professional_id,service_id,customer_name,customer_phone,scheduled_at,duration_minutes,total_price_cents,status) VALUES(company,staff,item,'Fixture customer','test',now(),30,5000,'confirmed') RETURNING id INTO booking;
UPDATE saas_appointments SET status='completed' WHERE tenant_id=company AND id=booking;
SELECT count(*) INTO n FROM saas_appointments WHERE tenant_id=company AND id=booking AND status='completed';IF n<>1 THEN RAISE EXCEPTION 'Appointment persistence failed'; END IF;
ELSE
INSERT INTO saas_products(tenant_id,name,category,price_cents) VALUES(company,'Fixture product','Fixture',2500) RETURNING id INTO product;
INSERT INTO saas_orders(tenant_id,customer_name,customer_phone,items_json,total_cents) VALUES(company,'Fixture customer','test','[]',2500) RETURNING id INTO sale;
UPDATE saas_orders SET status='preparing' WHERE tenant_id=company AND id=sale;
IF niche='clothing_store' THEN INSERT INTO saas_variants(tenant_id,product_id,name,stock_quantity) VALUES(company,product,'M / Blue',4) RETURNING id INTO variant; UPDATE saas_variants SET stock_quantity=3 WHERE tenant_id=company AND id=variant; END IF;
SELECT count(*) INTO n FROM saas_orders WHERE tenant_id=company AND id=sale AND status='preparing';IF n<>1 THEN RAISE EXCEPTION 'Order persistence failed'; END IF;
END IF;
IF other IS NOT NULL THEN
IF EXISTS(SELECT 1 FROM saas_orders WHERE tenant_id=company AND id IN (SELECT id FROM saas_orders WHERE tenant_id=other)) THEN RAISE EXCEPTION 'Predicate isolation failed'; END IF;
END IF;
other:=company;
END LOOP;
END $$
