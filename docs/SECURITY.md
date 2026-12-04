# Security Strategy

## Authentication

- Django custom user model
- Django REST Framework JWT access and refresh tokens
- Secure password hashing configured by Django
- Password reset with expiring, single-use tokens
- Refresh-token rotation and logout revocation where supported

## Authorization

Roles: Owner, Admin, Editor, Member.

- Owner: workspace administration, membership, billing, and data
- Admin: workspace administration and content operations
- Editor: create and edit content and media
- Member: create work according to future-granted permissions

Authorization must be enforced in backend permission classes and object-level checks. Frontend route hiding is only usability, not security.

## Workspace isolation

Every database query for tenant data must begin from a workspace identity derived from membership or an owned object. API endpoints must never retrieve a resource by ID alone. Storage paths, signed URLs, exports, jobs, and background tasks must also verify workspace ownership.

## CSRF and CORS

Use browser-safe JWT transport and explicit CORS origin allowlists. Apply CSRF rules to cookie-authenticated endpoints. Never combine wildcard CORS origins with credentialed requests.

## Secrets

- Never commit API keys.
- Never expose provider secrets to Next.js client code.
- Development secrets live in ignored `.env` files.
- Production uses environment variables or a secret manager.
- Secret values are never serialized, logged, or included in Celery task arguments.

## Upload validation

Validate uploads by allowlisted media types and extensions, file size, container signature, and decoding capability. Filenames are untrusted. Store generated identifiers and MIME-derived safe paths. Scan or isolate uploads where future infrastructure requires it.

## Rate limiting

Apply limits to authentication, password reset, generation endpoints, uploads, and expensive job creation. Limits should combine user and workspace/IP strategies where appropriate.

## Data safety

- Parameterized ORM queries
- Serializer validation and size limits
- Audit timestamps and actor references
- Redact provider payloads and credentials from logs
- Request IDs for cross-service tracing
- Soft deletion for user content where appropriate
- Explicit backup and restore plan before production

## Dependency and supply-chain security

Pin dependencies, run automated update and vulnerability checks, minimize container privileges, and use non-root containers where practical.
