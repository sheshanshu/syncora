# Contributing to Syncora

Keep browser concerns in `apps/web`, API and data concerns in `apps/api`, reusable framework-independent contracts in `packages/shared`, and operational configuration in `infrastructure`. Use the [documentation index](README.md#documentation) to find the owner of each decision.

## Branches and commits

Branch from `main` using a short descriptive name such as `docs/tenant-boundary-reference` or `fix/attendance-date-validation`. Use focused commits with these Conventional Commit prefixes:

- `feat:` adds capability.
- `fix:` corrects behavior.
- `docs:` changes documentation.
- `refactor:` restructures existing behavior.
- `test:` changes verification coverage.
- `chore:` maintains the repository or toolchain.
- `ci:` changes continuous integration or delivery.

## Pull requests and review

Link the issue, describe the change and expected behavior, and identify impacts on scope, permissions, tenant boundaries, and documentation. Add screenshots when a visible change benefits from them. Record the checks you ran and their results, including any limitations.

Reviewers should verify the requested scope, alignment with authoritative documents, and any effects on access and data isolation. Obtain product approval before changing confirmed scope or role permissions. Update the affected documentation alongside the change.

When application checks exist, run the relevant checks and verify behavior through its normal entry point. For access-sensitive changes, include authorized and denied cases, including cross-tenant access. For foundation changes, check the workspace configuration, documentation links, and staged files.
