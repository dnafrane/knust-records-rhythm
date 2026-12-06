CREATE TABLE public.sync_operations(id uuid PRIMARY KEY,user_id uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT ON public.sync_operations TO authenticated;GRANT ALL ON public.sync_operations TO service_role;ALTER TABLE public.sync_operations ENABLE ROW LEVEL SECURITY;
CREATE INDEX sync_operations_user_idx ON public.sync_operations(user_id,created_at DESC);
CREATE POLICY operations_read ON public.sync_operations FOR SELECT TO authenticated USING(user_id=(select auth.uid()) AND (select public.is_executive()));
CREATE POLICY operations_insert ON public.sync_operations FOR INSERT TO authenticated WITH CHECK(user_id=(select auth.uid()) AND (select public.is_executive()));
CREATE FUNCTION public.record_service_attendance(operation_id uuid,service_name text,service_day date,member_ids uuid[],present_ids uuid[],expected_version timestamptz DEFAULT NULL) RETURNS integer LANGUAGE plpgsql SET search_path=public AS $$ DECLARE service_row attendance_services; member uuid; BEGIN
IF NOT public.is_executive() THEN RAISE EXCEPTION 'Approved executive access required'; END IF;
IF service_day>current_date THEN RAISE EXCEPTION 'Cannot record attendance for a future service';END IF;
IF cardinality(member_ids)>500 OR cardinality(member_ids)=0 THEN RAISE EXCEPTION 'Select between 1 and 500 registered members';END IF;
IF EXISTS(SELECT 1 FROM sync_operations WHERE id=operation_id AND user_id=auth.uid()) THEN RETURN cardinality(present_ids); END IF;
PERFORM pg_advisory_xact_lock(hashtext(service_name||service_day));
SELECT * INTO service_row FROM attendance_services WHERE name=service_name AND service_date=service_day AND deleted_at IS NULL FOR UPDATE;
IF FOUND THEN IF expected_version IS NULL OR service_row.updated_at IS DISTINCT FROM expected_version THEN RAISE EXCEPTION 'Attendance changed on another device. Reload before saving';END IF; UPDATE attendance_services SET updated_at=now() WHERE id=service_row.id;
ELSE INSERT INTO attendance_services(name,service_date) VALUES(service_name,service_day) RETURNING * INTO service_row; END IF;
FOREACH member IN ARRAY member_ids LOOP
IF NOT EXISTS(SELECT 1 FROM members WHERE id=member AND deleted_at IS NULL) THEN RAISE EXCEPTION 'Member is unavailable';END IF;
INSERT INTO attendance_records(member_id,service_id,present) VALUES(member,service_row.id,member=ANY(present_ids)) ON CONFLICT(member_id,service_id) DO UPDATE SET present=excluded.present;
END LOOP;
INSERT INTO sync_operations(id,user_id) VALUES(operation_id,auth.uid());RETURN cardinality(present_ids);
END $$;
REVOKE EXECUTE ON FUNCTION public.record_service_attendance(uuid,text,date,uuid[],uuid[],timestamptz) FROM public,anon;GRANT EXECUTE ON FUNCTION public.record_service_attendance(uuid,text,date,uuid[],uuid[],timestamptz) TO authenticated;