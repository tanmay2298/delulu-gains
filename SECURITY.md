# Security

This is a static browser app, with browser-local workout data and optional Google Drive backups. It has no application server or central user database.

## Reporting

Use the repository's GitHub **Security → Report a vulnerability** option if enabled. Maintainers should enable private vulnerability reporting before public launch. Do not post personal backups, access tokens or exploit details in a public issue. If private reporting is unavailable, ask the maintainer for a private contact without publishing the sensitive details.

## Maintainer checklist

- Run `npm ci`, `npm test` and `npm audit` before a release; review dependency updates.
- Protect the default branch, review contributions, and require tests before merging. Untrusted pull requests must not receive deployment secrets.
- Use MFA/passkeys for GitHub, Cloudflare and Google accounts. Scope any automation tokens to the required project.
- Publish only `dist/`; preserve `public/_headers` security policies. Other hosts need equivalent headers.
- Never store private exports, environment secrets or authentication state in the repository. A public OAuth client ID is not a secret; an OAuth client secret is.
- Keep production Google OAuth origins narrow, and test OAuth/restore on your own account before offering Drive to others.
- No formal support SLA is promised. Consumers should review their deployed version and maintain exports.

## Boundaries

The same browser profile on the same origin shares local data. Local data and exported backups are not encrypted by the app. Browser extensions, device access, or malicious JavaScript served by a compromised hosting account can expose them. Self-hosting provides control of deployment, not protection from a compromised device.

Imports require user selection and explicit restore confirmation; restore replaces local data transactionally. File and Drive backup reads are capped at 50 MB, but large valid inputs may still be expensive on low-memory devices. Drive ownership is a best-effort one-phone safeguard, not a concurrency-safe synchronization protocol.

A CSP, anti-framing headers, strict schemas and automated tests reduce risk; they do not constitute a guarantee or independent security certification. Physical iPhone/Android, real OAuth flows and hosting-account security need separate verification.
