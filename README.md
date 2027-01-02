# Syncora

Syncora is a multi-tenant organizational management platform for schools, colleges, universities, and other educational institutions. Its goal is to bring academic and administrative workflows, including scheduling, attendance, tasks, events, and notifications, into one platform. The architecture should accommodate other organization types as product scope evolves.

This local, non-production foundation preview contains a public Next.js shell, a NestJS health API, and a framework-independent TypeScript package. It provides no accounts, protected routes, institutional data, business workflows, or live service integrations.

## Architectural principles

- Use `organization_id` as the proposed tenant ownership identifier. Enforce isolation in the application and data-access layers. Cross-organization access requires explicit approval and scope.
- Evaluate system roles and permissions within organizational scope. Keep designations, organizational relationships, and delegated authority distinct.
- Model centralized, decentralized, affiliated, autonomous, and hybrid institutions without assuming a fixed hierarchy.
- Keep domain boundaries modular and route scope or permission changes through product review.

## Confirmed technology stack

| Area | Technologies |
| --- | --- |
| Web | Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, React Hook Form, Zod, TanStack Query, Zustand, TanStack Table, Apache ECharts, Lucide React |
| API | NestJS, TypeScript, REST, OpenAPI/Swagger, Prisma, PostgreSQL, Redis |
| Repository and infrastructure | Git, GitHub, pnpm, Docker, Nginx |

See the [architecture index](docs/03-architecture/README.md) for the web and API boundaries and the [decision register](docs/05-decisions/README.md) for approvals that gate implementation. PostgreSQL hosting, authentication, notification providers and exact Redis duties remain open.

## Repository layout

| Path | Purpose |
| --- | --- |
| [apps/web](apps/web/README.md) | Web application |
| [apps/api](apps/api/README.md) | Backend API |
| [packages/shared](packages/shared/README.md) | Framework-independent TypeScript contracts and utilities |
| [infrastructure/docker](infrastructure/docker/README.md) | Container configuration and operational guidance |
| [infrastructure/nginx](infrastructure/nginx/README.md) | Reverse proxy configuration and operational guidance |
| [scripts](scripts/README.md) | Repository automation |
| [.github](.github/workflows/ci.yml) | Foundation validation workflow |
| [Disposable validation harness](https://github.com/sheshanshu/syncora/pull/3) | Separate architecture-validation draft PR |

## Documentation

- [Product](docs/01-product/README.md)
- [Requirements](docs/02-requirements/README.md)
- [Architecture](docs/03-architecture/README.md)
- [Development](docs/04-development/README.md)
- [Decisions](docs/05-decisions/README.md)
- [Deployment](docs/06-deployment/README.md)

## Getting started

Use Git, Node.js 24.19.0, and pnpm 11.25.0. In Windows PowerShell, install and start the workspace from this directory:

~~~powershell
npm.cmd install --global pnpm@11.25.0  # If the pinned pnpm version is not installed
pnpm.cmd install --frozen-lockfile
pnpm.cmd dev
~~~

On Linux, use `npm` and `pnpm` in place of their `.cmd` launchers. The processes bind to loopback by default. Stop them with Ctrl+C in the terminal where the command is running.

Defaults require no environment files. To override them, copy `apps/api/.env.example` to `apps/api/.env` and `apps/web/.env.example` to `apps/web/.env.local`. Use `HOST` and `PORT` for the API listener and `SYNCORA_API_BASE_URL` for the web server’s API origin and version prefix. Restart the processes after making changes. If the API port changes, update the web server’s base URL to match.

| Service | Local URL |
| --- | --- |
| Web preview | http://localhost:3000 |
| API liveness | http://127.0.0.1:3001/api/v1/health/live |
| API readiness | http://127.0.0.1:3001/api/v1/health/ready |

Readiness describes initialized HTTP service only. The preview performs a server-side readiness check on each page load and shows a safe unavailable state if the API is down.

### Run the services separately

Build the shared contracts first. Start each application command in its own terminal:

~~~powershell
pnpm.cmd --filter @syncora/shared build
pnpm.cmd --filter @syncora/api dev
pnpm.cmd --filter @syncora/web dev
~~~

If you edit shared package source, stop the development processes and run the shared build command again, then restart both apps. The combined development command builds shared once at startup.

### Validate and build

~~~powershell
Invoke-RestMethod http://127.0.0.1:3001/api/v1/health/live
Invoke-RestMethod http://127.0.0.1:3001/api/v1/health/ready
pnpm.cmd lint
pnpm.cmd typecheck
pnpm.cmd test
pnpm.cmd build
pnpm.cmd smoke
~~~

Both API responses contain `status: ok` and `service: syncora-api`. `pnpm verify` runs all four workspace checks. After a build, `pnpm smoke` uses temporary loopback ports to start the built apps, stop and restart the API, and check the preview’s rendered status in all three states. CI runs it after `pnpm verify`. The test reserves separate loopback ports and keeps the web reservation until API startup completes. The OS can still reassign a port between reservation release and application bind. Only a confirmed address-in-use startup error retries the complete scenario, with at most three attempts. Recovery within an attempt uses the original API port. No API process is needed for production builds.

When more complex API routes are introduced, add internal error classification, correlation identifiers, secret redaction and safe operational diagnostics. Public error responses should remain generic.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Report vulnerabilities privately using the process in [SECURITY.md](SECURITY.md).
