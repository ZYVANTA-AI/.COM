# VEXORA AI — Security Policy
## Secret management
Store provider keys only in the hosting platform's secret/environment manager or a dedicated secrets manager. Never place keys in HTML, JavaScript delivered to browsers, local storage, GitHub commits, screenshots, prompts or logs. Rotate and revoke exposed keys immediately.

## Production requirements before public accounts
- HTTPS everywhere and secure headers.
- Authentication with secure, HttpOnly, SameSite cookies and CSRF protection where applicable.
- Server-side authorization and role checks on every protected route.
- Per-user quotas, rate limits, request-size limits and abuse monitoring.
- Database encryption/backups and tested restore procedures.
- Audit logging without secrets or unnecessary prompt contents.
- Dependency updates, vulnerability scanning and incident response.
- Secure OAuth for social platforms; never collect social passwords.
- Privacy-safe deletion and retention controls.

## Reporting
Security contact: [security email]. Publish a coordinated vulnerability disclosure process before launch.

The starter server has only a simple in-memory per-IP limiter. It is not production-grade protection and does not implement user accounts or admin authorization.
