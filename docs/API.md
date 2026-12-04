# API Architecture

## Technology

Django REST Framework with JWT authentication.

## Base conventions

- Versioned prefix: `/api/v1/`
- JSON request and response bodies
- UUID resource identifiers
- Cursor or offset pagination depending on use case
- Consistent problem format:

```json
{
  "code": "resource_not_found",
  "message": "The requested resource was not found.",
  "details": {},
  "request_id": "uuid"
}
```

## Authentication endpoints

- Register
- Login
- Refresh
- Logout
- Password reset request
- Password reset confirmation
- Current user profile

## Core endpoint groups

```text
/api/v1/workspaces/
/api/v1/workspaces/{id}/members/
/api/v1/brands/
/api/v1/projects/
/api/v1/projects/{id}/ideas/
/api/v1/projects/{id}/scripts/
/api/v1/projects/{id}/storyboards/
/api/v1/projects/{id}/scenes/
/api/v1/projects/{id}/media/
/api/v1/generation-jobs/
/api/v1/renders/
/api/v1/trends/
/api/v1/analytics/
/api/v1/credits/
/api/v1/notifications/
/api/v1/providers/
```

## Workspace header

Use an authenticated workspace token/header or authenticated session context with an explicit active workspace. The backend must not assume that a workspace identifier is acceptable without membership verification.

## Mandatory checks

Every workspace-scoped endpoint must validate:

1. Authentication.
2. Workspace membership.
3. Minimum role where the operation is privileged.
4. Project/resource ownership.
5. Request and file validation.

Object lookup must include workspace scope or immediately verify returned ownership.

## Job endpoints

Job creation endpoints should return `202 Accepted` with the job identifier and initial status. Polling endpoints expose provider-neutral status and normalized errors.

## Idempotency

Accept `Idempotency-Key` for credit deductions, generation requests, and render requests. Store the key and original operation result within the workspace for an appropriate retention period.

## OpenAPI

DRF schemas must be generated for review and frontend type generation. Authentication and workspace requirements must be documented explicitly.
