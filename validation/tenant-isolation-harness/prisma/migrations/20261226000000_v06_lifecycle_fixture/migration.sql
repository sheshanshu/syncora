CREATE SCHEMA v06;
GRANT USAGE ON SCHEMA v06 TO syncora_harness_app;

CREATE TABLE v06.documents (
    owner text NOT NULL,
    id text NOT NULL,
    content text NOT NULL,
    PRIMARY KEY (owner, id)
);

CREATE TABLE v06.authority (
    id text PRIMARY KEY,
    owner text NOT NULL,
    resource text NOT NULL,
    organization text NOT NULL,
    membership text NOT NULL,
    actor text NOT NULL,
    status text NOT NULL CHECK (status IN ('active', 'suspended', 'revoked')),
    generation integer NOT NULL CHECK (generation > 0),
    UNIQUE (id, owner),
    FOREIGN KEY (owner, resource) REFERENCES v06.documents (owner, id)
);

CREATE TABLE v06.jobs (
    id text PRIMARY KEY,
    authority text NOT NULL,
    owner text NOT NULL,
    generation integer NOT NULL CHECK (generation > 0),
    state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'blocked', 'completed')),
    UNIQUE (id, owner),
    FOREIGN KEY (authority, owner) REFERENCES v06.authority (id, owner)
);

CREATE TABLE v06.effects (
    job text PRIMARY KEY,
    owner text NOT NULL,
    FOREIGN KEY (job, owner) REFERENCES v06.jobs (id, owner)
);

CREATE TABLE v06.audit (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event text NOT NULL,
    owner text NOT NULL,
    authority text NOT NULL,
    subject text NOT NULL,
    actor text NOT NULL,
    recorded_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON v06.documents, v06.authority, v06.jobs, v06.effects TO syncora_harness_app;
GRANT SELECT, INSERT ON v06.audit TO syncora_harness_app;
