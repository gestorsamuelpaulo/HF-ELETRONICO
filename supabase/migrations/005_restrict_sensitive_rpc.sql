-- Sensitive functions are invoked only from permission-checked server routes
-- using the Supabase service role. Browser roles must not bypass those checks.
REVOKE EXECUTE ON FUNCTION public.create_order_atomic(uuid,jsonb,jsonb,text,text,text,text,jsonb,numeric,boolean) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.record_stock_movement_atomic(uuid,text,integer,text,uuid,numeric) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_order_status_atomic(uuid,text,text,uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_coupon_server(text,numeric,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(uuid,jsonb,jsonb,text,text,text,text,jsonb,numeric,boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.record_stock_movement_atomic(uuid,text,integer,text,uuid,numeric) TO service_role;
GRANT EXECUTE ON FUNCTION public.update_order_status_atomic(uuid,text,text,uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.validate_coupon_server(text,numeric,jsonb) TO service_role;
