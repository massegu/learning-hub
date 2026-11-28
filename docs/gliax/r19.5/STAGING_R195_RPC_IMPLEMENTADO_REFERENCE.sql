-- READ-ONLY SNAPSHOT OF FUNCTIONS LIVE ON GLIAX_staging_qa, 2026-11-28.
-- NOT A MIGRATION. DO NOT EXECUTE OR DEPLOY WITHOUT REVIEW.
-- Captured from pg_get_functiondef after first R19.5 atomic RPC migration.
-- The first staging deployment also removed direct INSERT privilege for content_seen,
-- added index content_seen_r195_reservation_request_uniq on domain gliax:r195:reserved,
-- and granted authenticated EXECUTE on the two functions below.

CREATE OR REPLACE FUNCTION public.r195_confirm(p_profile uuid, p_request uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 u uuid:=auth.uid();e public.content_seen%ROWTYPE;m jsonb;
 candidate_id text; collision text := null; is_late boolean := false;
BEGIN
 IF u IS NULL OR p_profile IS NULL OR p_request IS NULL
 OR NOT EXISTS(SELECT 1 FROM public.learner_profiles p WHERE p.id=p_profile AND p.account_id=u)
 THEN RAISE EXCEPTION 'R195 owner denied' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_profile::text,195));
 SELECT * INTO e FROM public.content_seen
 WHERE profile_id=p_profile AND user_id=u
 AND item_signature=p_request::text AND domain IN('gliax:r195','gliax:r195:reserved')
 ORDER BY id DESC LIMIT 1 FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Reservation not found' USING ERRCODE='22023'; END IF;
 m:=e.mechanic_signature::jsonb; candidate_id:=m->>'caseId';
 IF e.domain='gliax:r195' THEN
  RETURN jsonb_build_object('status','confirmed','requestId',p_request,'caseId',candidate_id,
     'idempotent',true,'conflict',m ? 'collisionKind','lateConfirmation',coalesce((m->>'lateConfirmation')::boolean,false));
 END IF;
 IF candidate_id IS NULL THEN RAISE EXCEPTION 'Malformed reservation' USING ERRCODE='22023'; END IF;
 is_late:=coalesce((m->>'expiresAt')::timestamptz < now(),false);
 IF EXISTS(SELECT 1 FROM public.content_seen s
           WHERE s.profile_id=p_profile AND s.id<>e.id AND s.domain='gliax:r195'
           AND s.mechanic_signature::jsonb->>'caseId'=candidate_id)
 THEN collision:='already_confirmed';
 ELSIF EXISTS(SELECT 1 FROM public.content_seen s
           WHERE s.profile_id=p_profile AND s.id<>e.id AND s.domain='gliax:r195:reserved'
           AND s.mechanic_signature::jsonb->>'caseId'=candidate_id
           AND (s.mechanic_signature::jsonb->>'expiresAt')::timestamptz > now())
 THEN collision:='overlapping_reservation';
 END IF;
 m := (m-'expiresAt') || jsonb_build_object(
   'lateConfirmation',is_late,'confirmedAt',to_char(clock_timestamp() AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"'));
 IF collision IS NOT NULL THEN m:=m||jsonb_build_object('collisionKind',collision); END IF;
 UPDATE public.content_seen SET domain='gliax:r195',created_at=clock_timestamp(),mechanic_signature=m::text WHERE id=e.id;
 RETURN jsonb_build_object('status','confirmed','requestId',p_request,'caseId',candidate_id,
   'idempotent',false,'conflict',collision IS NOT NULL,'collisionKind',collision,'lateConfirmation',is_late);
END $function$;

CREATE OR REPLACE FUNCTION public.r195_reserve(p_profile uuid, p_request uuid, p_candidates jsonb, p_family text, p_age text, p_level integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); i jsonb; prior public.content_seen%ROWTYPE; meta jsonb; candidate_id text; t timestamptz;
BEGIN
 IF u IS NULL OR p_profile IS NULL OR p_request IS NULL OR NOT EXISTS(SELECT 1 FROM public.learner_profiles p WHERE p.id=p_profile AND p.account_id=u) THEN RAISE EXCEPTION 'R195 owner denied' USING ERRCODE='42501'; END IF;
 IF p_family NOT IN ('CP','EC','IN','AR','planning','constraints','goal-change','supervision') OR p_age NOT IN ('early','junior','primary','middle','teen') OR p_level NOT IN (1,2,3) THEN RAISE EXCEPTION 'Invalid R195 selection' USING ERRCODE='22023'; END IF;
 IF jsonb_typeof(p_candidates) IS DISTINCT FROM 'array' OR jsonb_array_length(p_candidates) NOT BETWEEN 1 AND 5000 THEN RAISE EXCEPTION 'Invalid R195 candidate pool' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_profile::text,195));
 SELECT * INTO prior FROM public.content_seen WHERE profile_id=p_profile AND user_id=u AND item_signature=p_request::text AND domain IN ('gliax:r195','gliax:r195:reserved') ORDER BY id DESC LIMIT 1 FOR UPDATE;
 IF FOUND THEN
  meta:=prior.mechanic_signature::jsonb;
  IF meta->>'family' IS DISTINCT FROM p_family OR meta->>'ageBand' IS DISTINCT FROM p_age OR (meta->>'level')::integer IS DISTINCT FROM p_level THEN RAISE EXCEPTION 'Request identity conflict' USING ERRCODE='23505'; END IF;
  IF prior.domain='gliax:r195' THEN RETURN jsonb_build_object('status','confirmed','requestId',p_request,'caseId',meta->>'caseId'); END IF;
  IF (meta->>'expiresAt')::timestamptz <= now() THEN RAISE EXCEPTION 'Reservation expired' USING ERRCODE='22023'; END IF;
  RETURN jsonb_build_object('status','reserved','requestId',p_request,'caseId',meta->>'caseId','expiresAt',meta->>'expiresAt');
 END IF;
 FOR i IN SELECT value FROM jsonb_array_elements(p_candidates) AS e(value) LOOP
  IF jsonb_typeof(i) IS DISTINCT FROM 'object' OR i->>'family' IS DISTINCT FROM p_family OR i->>'ageBand' IS DISTINCT FROM p_age OR i->>'level' IS DISTINCT FROM p_level::text THEN RAISE EXCEPTION 'Candidate outside fixed professional controls' USING ERRCODE='22023'; END IF;
  candidate_id:=i->>'caseId';
  IF candidate_id IS NULL OR length(candidate_id) NOT BETWEEN 1 AND 180 OR candidate_id ~ '[[:cntrl:]]' THEN RAISE EXCEPTION 'Invalid case ID' USING ERRCODE='22023'; END IF;
  -- Verify ID, age, level and content version against a server-owned technical reference inventory.
  IF NOT EXISTS (
    SELECT 1 FROM private.r195_reference_catalog c
    WHERE c.case_id=candidate_id
      AND c.family=p_family AND c.age_band=p_age AND c.level=p_level
      AND c.content_version=i->>'contentVersion'
      AND c.catalog_status='technical_reference'
  ) THEN CONTINUE; END IF;
  IF EXISTS(SELECT 1 FROM public.content_seen s WHERE s.profile_id=p_profile AND s.domain='gliax:r195' AND s.mechanic_signature::jsonb->>'caseId'=candidate_id) THEN CONTINUE; END IF;
  IF EXISTS(SELECT 1 FROM public.content_seen s WHERE s.profile_id=p_profile AND s.domain='gliax:r195:reserved' AND s.mechanic_signature::jsonb->>'caseId'=candidate_id AND (s.mechanic_signature::jsonb->>'expiresAt')::timestamptz>now()) THEN CONTINUE; END IF;
  t:=now()+interval '10 minutes';
  meta:=jsonb_build_object('caseId',candidate_id,'family',p_family,'ageBand',p_age,'level',p_level,'mechanismId',left(coalesce(i->>'mechanismId',''),120),'structureId',left(coalesce(i->>'structureId',''),120),'semanticClusterId',left(coalesce(i->>'semanticClusterId',''),120),'contentVersion',left(coalesce(i->>'contentVersion',''),80),'expiresAt',to_char(t AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"'));
  IF octet_length(meta::text)>768 THEN RAISE EXCEPTION 'R195 reservation metadata oversized' USING ERRCODE='22023'; END IF;
  INSERT INTO public.content_seen(user_id,profile_id,domain,item_signature,mechanic_signature) VALUES(u,p_profile,'gliax:r195:reserved',p_request::text,meta::text);
  RETURN jsonb_build_object('status','reserved','requestId',p_request,'caseId',candidate_id,'expiresAt',meta->>'expiresAt');
 END LOOP;
 RETURN jsonb_build_object('status','coverage_exhausted','requestId',p_request);
END $function$;
