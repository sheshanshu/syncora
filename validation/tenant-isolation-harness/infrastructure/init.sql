COMMENT ON DATABASE syncora_validation IS 'syncora-tenant-isolation-harness-v1';

CREATE ROLE syncora_harness_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
    PASSWORD 'disposable_runtime_fixture';
REVOKE CONNECT, TEMPORARY ON DATABASE syncora_validation FROM PUBLIC;
GRANT CONNECT ON DATABASE syncora_validation TO syncora_harness_app;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO syncora_harness_app;
