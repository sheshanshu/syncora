CREATE SEQUENCE v06.subject_epoch AS integer;
GRANT USAGE ON SEQUENCE v06.subject_epoch TO syncora_harness_app;

ALTER TABLE public.organizations
    ADD COLUMN lifecycle_epoch integer NOT NULL DEFAULT nextval('v06.subject_epoch');
ALTER TABLE public.organization_memberships
    ADD COLUMN lifecycle_epoch integer NOT NULL DEFAULT nextval('v06.subject_epoch');

CREATE FUNCTION v06.advance_subject_epoch() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.lifecycle_epoch := nextval('v06.subject_epoch');
    RETURN NEW;
END;
$$;

CREATE TRIGGER organization_lifecycle_epoch
BEFORE UPDATE ON public.organizations FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status OR OLD.id IS DISTINCT FROM NEW.id
      OR OLD.lifecycle_epoch IS DISTINCT FROM NEW.lifecycle_epoch)
EXECUTE FUNCTION v06.advance_subject_epoch();

CREATE TRIGGER membership_lifecycle_epoch
BEFORE UPDATE ON public.organization_memberships FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status OR OLD.permissions IS DISTINCT FROM NEW.permissions
      OR OLD.id IS DISTINCT FROM NEW.id OR OLD.organization_id IS DISTINCT FROM NEW.organization_id
      OR OLD.user_id IS DISTINCT FROM NEW.user_id OR OLD.lifecycle_epoch IS DISTINCT FROM NEW.lifecycle_epoch)
EXECUTE FUNCTION v06.advance_subject_epoch();

ALTER TABLE v06.jobs
    ADD COLUMN membership_epoch integer,
    ADD COLUMN organization_epoch integer,
    ADD COLUMN owner_epoch integer;

-- Old intents cannot prove which membership or tenant generation authorized them.
UPDATE v06.jobs SET state = 'blocked' WHERE state = 'pending';
ALTER TABLE v06.jobs ADD CONSTRAINT pending_job_has_subject_epochs CHECK (
    state <> 'pending' OR (
        membership_epoch IS NOT NULL AND organization_epoch IS NOT NULL AND owner_epoch IS NOT NULL
    )
);
