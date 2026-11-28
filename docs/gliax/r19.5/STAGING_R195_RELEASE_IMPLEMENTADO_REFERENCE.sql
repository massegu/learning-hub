-- Snapshot from GLIAX_staging_qa, 2026-11-28. Documentation only; NOT an executable migration.
-- Owner-checked cancellation of unseen R19.5 reservations, never deletes confirmed exposures.
CREATE OR REPLACE FUNCTION public.r195_release(p_profile uuid, p_request uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); entry public.content_seen%ROWTYPE;
BEGIN
 IF u IS NULL OR p_profile IS NULL OR p_request IS NULL
 OR NOT EXISTS (SELECT 1 FROM public.learner_profiles p WHERE p.id=p_profile AND p.account_id=u)
 THEN RAISE EXCEPTION 'R195 owner denied' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_profile::text,195));
 SELECT * INTO entry FROM public.content_seen
 WHERE profile_id=p_profile AND user_id=u
 AND item_signature=p_request::text AND domain IN('gliax:r195:reserved','gliax:r195')
 ORDER BY id DESC LIMIT 1 FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','absent','requestId',p_request); END IF;
 IF entry.domain='gliax:r195' THEN RETURN jsonb_build_object('status','confirmed','requestId',p_request); END IF;
 DELETE FROM public.content_seen WHERE id=entry.id AND domain='gliax:r195:reserved';
 RETURN jsonb_build_object('status','released','requestId',p_request);
END $function$;
