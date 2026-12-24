# Security policy

Use the repository's GitHub Security tab to report a vulnerability privately if private vulnerability reporting is available. Otherwise, ask a repository maintainer for a private reporting channel before sharing details. Include the affected revision, impact, and minimal reproduction using synthetic records. Keep credentials, personal data, and vulnerability details out of public issues and pull requests.

Use environment variables or an approved secret store for sensitive settings. Commit example environment files with placeholders. Keep local environment files, private keys, credentials, production logs, and institutional exports out of version control. Revoke and rotate exposed credentials and notify the maintainers through a private channel.

Review dependency additions and updates for security advisories, maintenance status, and necessity. When packages are introduced, use the project lockfile and verify security fixes against affected dependents.

Tenant isolation is a security requirement. Validate organization context and explicit permissions on the server and scope data access by ownership. Restrict cross-organization access to approved grants. Keep sensitive institutional data out of logs and test unauthorized access with synthetic tenants.
