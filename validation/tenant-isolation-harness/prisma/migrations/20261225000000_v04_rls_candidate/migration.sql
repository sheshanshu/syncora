CREATE ROLE syncora_harness_rls LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE
    NOREPLICATION NOBYPASSRLS PASSWORD 'disposable_rls_fixture';
GRANT CONNECT ON DATABASE syncora_validation TO syncora_harness_rls;

CREATE SCHEMA v04;
REVOKE ALL ON SCHEMA v04 FROM PUBLIC;
GRANT USAGE ON SCHEMA v04 TO syncora_harness_rls;

CREATE TABLE v04.resources (
    organization_id text NOT NULL,
    id text NOT NULL,
    name text NOT NULL,
    PRIMARY KEY (organization_id, id)
);

CREATE TABLE v04.children (
    organization_id text NOT NULL,
    id text NOT NULL,
    resource_id text NOT NULL,
    name text NOT NULL,
    PRIMARY KEY (organization_id, id),
    FOREIGN KEY (organization_id, resource_id) REFERENCES v04.resources (organization_id, id)
);

INSERT INTO v04.resources (organization_id, id, name) VALUES
    ('org-a', 'alpha', 'A-only parent'),
    ('org-a', 'shared', 'A shared ID'),
    ('org-b', 'beta', 'B-only parent'),
    ('org-b', 'shared', 'B shared ID'),
    ('org-c', 'gamma', 'C-only parent');

INSERT INTO v04.children (organization_id, id, resource_id, name) VALUES
    ('org-a', 'shared-child', 'shared', 'A-only label'),
    ('org-b', 'shared-child', 'shared', 'B-only label'),
    ('org-b', 'beta-child', 'beta', 'B-only child');

ALTER TABLE v04.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE v04.resources FORCE ROW LEVEL SECURITY;
ALTER TABLE v04.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE v04.children FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_scope ON v04.resources TO syncora_harness_rls
    USING (organization_id = nullif(current_setting('syncora.organization_id', true), ''))
    WITH CHECK (organization_id = nullif(current_setting('syncora.organization_id', true), ''));
CREATE POLICY tenant_scope ON v04.children TO syncora_harness_rls
    USING (organization_id = nullif(current_setting('syncora.organization_id', true), ''))
    WITH CHECK (organization_id = nullif(current_setting('syncora.organization_id', true), ''));

GRANT SELECT, INSERT, UPDATE, DELETE ON v04.resources, v04.children TO syncora_harness_rls;
