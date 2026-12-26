# Syncora

Syncora is a multi-tenant organizational management platform for schools, colleges, universities, and other educational institutions. Its goal is to bring academic and administrative workflows, including scheduling, attendance, tasks, events, and notifications, into one platform. The architecture should accommodate other organization types as product scope evolves.

This repository contains the monorepo foundation. Application development is pending.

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
| [.github](.github/workflows/README.md) | Issue and PR templates and workflow guidance |

## Documentation

- [Product](docs/01-product/README.md)
- [Requirements](docs/02-requirements/README.md)
- [Architecture](docs/03-architecture/README.md)
- [Development](docs/04-development/README.md)
- [Decisions](docs/05-decisions/README.md)
- [Deployment](docs/06-deployment/README.md)

## Getting started

Prerequisites are Git, Node.js 24 (verified with 24.19.0), and pnpm 11.25.0. Install pnpm with `npm install --global pnpm@11.25.0` if needed. From the repository root, run:

```sh
pnpm --version
pnpm list --recursive --depth -1
```

The version command checks the toolchain pin. The list command reads the workspace and currently lists the root package. The three workspace locations will appear after they receive their own package manifests in a later phase.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Report vulnerabilities privately using the process in [SECURITY.md](SECURITY.md).
