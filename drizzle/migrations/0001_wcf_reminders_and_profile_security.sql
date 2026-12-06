REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE(full_name,preferences) ON public.profiles TO authenticated;
CREATE POLICY profiles_self_update ON public.profiles FOR UPDATE TO authenticated USING(id=(select auth.uid()) AND (select public.is_executive())) WITH CHECK(id=(select auth.uid()) AND (select public.is_executive()));
REVOKE UPDATE ON public.notifications FROM authenticated; GRANT UPDATE(read_at) ON public.notifications TO authenticated;
CREATE FUNCTION public.daily_fellowship_checks() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
WITH changed AS (UPDATE members SET status='Inactive' WHERE deleted_at IS NULL AND status='Active' AND coalesce(last_attendance,registered_on)<=current_date-(SELECT inactivity_days FROM system_settings WHERE id='global') RETURNING *)
INSERT INTO notifications(recipient_id,title,description,related_id,category,dedupe_key)
SELECT p.id,'Member needs a check-in',m.full_name||' has not attended recently.',m.id,'inactivity','inactive:'||m.id||':'||coalesce(m.last_attendance,m.registered_on)||':'||p.id FROM changed m JOIN profiles p ON p.active JOIN user_roles r ON r.user_id=p.id WHERE p.id=m.assigned_executive_id OR r.role IN ('president','vice_coordinator') ON CONFLICT(dedupe_key) DO NOTHING;
INSERT INTO notifications(recipient_id,title,description,related_id,category,dedupe_key)
SELECT p.id,CASE WHEN m.birthday_day=extract(day from current_date) AND m.birthday_month=extract(month from current_date) THEN 'Birthday today' ELSE 'Birthday tomorrow' END,m.full_name||' is celebrating a birthday.',m.id,'birthday','birthday:'||m.id||':'||current_date||':'||p.id FROM members m JOIN profiles p ON p.active JOIN user_roles r ON r.user_id=p.id WHERE m.deleted_at IS NULL AND ((m.birthday_day=extract(day from current_date) AND m.birthday_month=extract(month from current_date)) OR (m.birthday_day=extract(day from current_date+1) AND m.birthday_month=extract(month from current_date+1))) AND (p.id=m.assigned_executive_id OR r.role IN ('president','vice_coordinator')) ON CONFLICT(dedupe_key) DO NOTHING;
INSERT INTO notifications(recipient_id,title,description,related_id,category,dedupe_key)
SELECT f.executive_id,'Follow-up reminder','A planned fellowship check-in is due.',f.id,'followup','followup:'||f.id||':'||current_date FROM followups f JOIN profiles p ON p.id=f.executive_id AND p.active WHERE f.deleted_at IS NULL AND f.next_followup<=current_date AND NOT EXISTS(SELECT 1 FROM followups newer WHERE newer.member_id=f.member_id AND newer.created_at>f.created_at AND newer.deleted_at IS NULL) ON CONFLICT(dedupe_key) DO NOTHING;
INSERT INTO notifications(recipient_id,title,description,related_id,category,dedupe_key)
SELECT p.id,'Upcoming event',e.name||' · '||e.event_date||' · '||e.location,e.id,'event','event:'||e.id||':'||current_date||':'||p.id FROM events e CROSS JOIN profiles p JOIN user_roles r ON r.user_id=p.id WHERE p.active AND e.deleted_at IS NULL AND e.status='Upcoming' AND e.event_date-current_date IN (7,3,1,0) ON CONFLICT(dedupe_key) DO NOTHING;
END $$;
REVOKE EXECUTE ON FUNCTION public.daily_fellowship_checks() FROM public,anon,authenticated; GRANT EXECUTE ON FUNCTION public.daily_fellowship_checks() TO service_role;
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('wcf-daily-fellowship-checks','0 6 * * *','SELECT public.daily_fellowship_checks()');