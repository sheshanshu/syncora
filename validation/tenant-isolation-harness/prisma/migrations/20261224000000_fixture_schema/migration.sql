CREATE TYPE "Status" AS ENUM ('ACTIVE', 'SUSPENDED', 'REVOKED');
CREATE TYPE "Permission" AS ENUM ('READ', 'CREATE', 'UPDATE', 'DELETE');

CREATE TABLE "organizations" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "status" "Status" NOT NULL DEFAULT 'ACTIVE',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "users" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "status" "Status" NOT NULL DEFAULT 'ACTIVE',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "organization_memberships" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "status" "Status" NOT NULL DEFAULT 'ACTIVE',
  "permissions" "Permission"[] NOT NULL DEFAULT ARRAY[]::"Permission"[],
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "organization_memberships_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "organization_memberships_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "organization_memberships_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "tenant_resources" (
  "organization_id" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "tenant_resources_pkey" PRIMARY KEY ("organization_id", "id"),
  CONSTRAINT "tenant_resources_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "tenant_resource_children" (
  "organization_id" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "tenant_resource_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "tenant_resource_children_pkey" PRIMARY KEY ("organization_id", "id"),
  CONSTRAINT "tenant_resource_children_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "harness_child_same_org_parent_fkey"
    FOREIGN KEY ("organization_id", "tenant_resource_id")
    REFERENCES "tenant_resources" ("organization_id", "id") ON DELETE CASCADE ON UPDATE RESTRICT
);

CREATE UNIQUE INDEX "users_email_key" ON "users" ("email");
CREATE UNIQUE INDEX "organization_memberships_organization_id_user_id_key"
  ON "organization_memberships" ("organization_id", "user_id");
CREATE INDEX "organization_memberships_user_id_idx" ON "organization_memberships" ("user_id");
CREATE INDEX "tenant_resource_children_organization_id_tenant_resource_id_idx"
  ON "tenant_resource_children" ("organization_id", "tenant_resource_id");

-- The fixture API needs data access, never migration history or schema changes.
GRANT SELECT, INSERT, UPDATE, DELETE
  ON "organizations", "users", "organization_memberships", "tenant_resources", "tenant_resource_children"
  TO syncora_harness_app;
REVOKE ALL ON TABLE "_prisma_migrations" FROM syncora_harness_app;
