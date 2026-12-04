# PHASE 1B — ACTUAL API SPECIFICATION

This document describes the **actual implemented** API endpoints as verified by audit.

---

## Authentication Endpoints

### Register User

```
POST /api/v1/auth/register/

Request:
{
  "email": "user@example.com",
  "password": "securepass123",
  "password_confirm": "securepass123",
  "first_name": "John",
  "last_name": "Doe"
}

Response (201 Created):
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "full_name": "John Doe",
    "is_active": true,
    "created_at": "2026-11-21T10:00:00Z"
  },
  "tokens": {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
  }
}

Errors (400):
  - Invalid email format
  - Password too short (< 8 chars)
  - Passwords don't match
  - Email already exists
  - Missing required fields
```

### Login

```
POST /api/v1/auth/login/

Request:
{
  "email": "user@example.com",
  "password": "securepass123"
}

Response (200 OK):
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}

Errors (401):
  - Email not found
  - Incorrect password
  - User account inactive

Errors (400):
  - Missing email or password
```

### Refresh Token

```
POST /api/v1/auth/refresh/

Request:
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}

Response (200 OK):
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}

Errors (401):
  - Invalid refresh token
  - Expired refresh token

Errors (400):
  - Missing refresh token
```

### Get Current User

```
GET /api/v1/auth/me/

Authentication: Required (Bearer token)

Response (200 OK):
{
  "id": 1,
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "full_name": "John Doe",
  "is_active": true,
  "created_at": "2026-11-21T10:00:00Z"
}

Errors (401):
  - No valid authentication token provided
```

### Update Current User

```
PATCH /api/v1/auth/me/

Authentication: Required (Bearer token)

Request:
{
  "first_name": "Jonathan",
  "last_name": "Smith"
}

Response (200 OK):
{
  "id": 1,
  "email": "user@example.com",
  "first_name": "Jonathan",
  "last_name": "Smith",
  "full_name": "Jonathan Smith",
  "is_active": true,
  "created_at": "2026-11-21T10:00:00Z"
}

Notes:
  - Email cannot be changed via this endpoint
  - Only first_name and last_name can be modified

Errors (401):
  - No valid authentication token
```

---

## Workspace Endpoints

### List User's Workspaces

```
GET /api/v1/workspaces/

Authentication: Required (Bearer token)

Response (200 OK):
[
  {
    "id": 1,
    "name": "My First Workspace",
    "slug": "my-first-workspace",
    "description": "My first workspace for testing",
    "owner": 1,
    "created_at": "2026-11-21T10:00:00Z",
    "updated_at": "2026-11-21T10:00:00Z"
  },
  {
    "id": 2,
    "name": "Team Workspace",
    "slug": "team-workspace",
    "description": "Shared team workspace",
    "owner": 2,
    "created_at": "2026-11-21T10:05:00Z",
    "updated_at": "2026-11-21T10:05:00Z"
  }
]

Notes:
  - Only returns workspaces where user is a member
  - Owner field shows the workspace owner's user ID

Errors (401):
  - No valid authentication token
```

### Create Workspace

```
POST /api/v1/workspaces/

Authentication: Required (Bearer token)

Request:
{
  "name": "My New Workspace",
  "slug": "my-new-workspace",
  "description": "A test workspace"
}

Response (201 Created):
{
  "id": 3,
  "name": "My New Workspace",
  "slug": "my-new-workspace",
  "description": "A test workspace",
  "owner": 1,
  "created_at": "2026-11-21T10:10:00Z",
  "updated_at": "2026-11-21T10:10:00Z"
}

Notes:
  - Authenticated user becomes owner
  - Slug must be unique across all workspaces
  - Slug is auto-generated if not provided

Errors (400):
  - Slug already exists
  - Invalid slug format
  - Missing required fields

Errors (401):
  - No valid authentication token
```

### Get Workspace Details

```
GET /api/v1/workspaces/{workspace_id}/

Authentication: Required (Bearer token)

Response (200 OK):
{
  "id": 1,
  "name": "My First Workspace",
  "slug": "my-first-workspace",
  "description": "My first workspace for testing",
  "owner": 1,
  "created_at": "2026-11-21T10:00:00Z",
  "updated_at": "2026-11-21T10:00:00Z"
}

Errors (404):
  - Workspace not found
  - User is not a member of this workspace

Errors (401):
  - No valid authentication token
```

### Update Workspace

```
PATCH /api/v1/workspaces/{workspace_id}/

Authentication: Required (Bearer token)
Permission: Admin or Owner

Request:
{
  "name": "Updated Workspace Name",
  "description": "Updated description"
}

Response (200 OK):
{
  "id": 1,
  "name": "Updated Workspace Name",
  "slug": "my-first-workspace",
  "description": "Updated description",
  "owner": 1,
  "created_at": "2026-11-21T10:00:00Z",
  "updated_at": "2026-11-21T10:15:00Z"
}

Errors (403):
  - User doesn't have admin/owner permission

Errors (404):
  - Workspace not found
  - User is not a member

Errors (401):
  - No valid authentication token
```

### Delete Workspace

```
DELETE /api/v1/workspaces/{workspace_id}/

Authentication: Required (Bearer token)
Permission: Owner only

Response (204 No Content):
(empty response)

Errors (403):
  - User is not the owner
  - User doesn't have delete permission

Errors (404):
  - Workspace not found
  - User is not a member

Errors (401):
  - No valid authentication token
```

---

## Workspace Membership Endpoints

### List Workspace Members

```
GET /api/v1/workspaces/{workspace_id}/memberships/

Authentication: Required (Bearer token)
Permission: Workspace member

Response (200 OK):
[
  {
    "id": 1,
    "user": 1,
    "workspace": 1,
    "role": "owner",
    "joined_at": "2026-11-21T10:00:00Z"
  },
  {
    "id": 2,
    "user": 2,
    "workspace": 1,
    "role": "admin",
    "joined_at": "2026-11-21T10:05:00Z"
  },
  {
    "id": 3,
    "user": 3,
    "workspace": 1,
    "role": "editor",
    "joined_at": "2026-11-21T10:10:00Z"
  }
]

Errors (403):
  - User is not a member of this workspace

Errors (404):
  - Workspace not found

Errors (401):
  - No valid authentication token
```

### Add Member to Workspace

```
POST /api/v1/workspaces/{workspace_id}/memberships/

Authentication: Required (Bearer token)
Permission: Admin or Owner

Request:
{
  "email": "newmember@example.com",
  "role": "editor"
}

Response (201 Created):
{
  "id": 4,
  "user": 4,
  "workspace": 1,
  "role": "editor",
  "joined_at": "2026-11-21T10:20:00Z"
}

Notes:
  - Valid roles: owner, admin, editor, viewer
  - User must exist (registered in system)
  - If user already a member, role is updated

Errors (404):
  - User with this email not found
  - Workspace not found

Errors (403):
  - User is not admin/owner of workspace

Errors (401):
  - No valid authentication token
```

### Update Membership

```
PATCH /api/v1/workspaces/{workspace_id}/memberships/{membership_id}/

Authentication: Required (Bearer token)
Permission: Admin or Owner

Request:
{
  "role": "admin"
}

Response (200 OK):
{
  "id": 3,
  "user": 3,
  "workspace": 1,
  "role": "admin",
  "joined_at": "2026-11-21T10:10:00Z"
}

Errors (403):
  - User is not admin/owner of workspace
  - Attempting to demote the last owner

Errors (404):
  - Membership not found
  - Workspace not found

Errors (401):
  - No valid authentication token
```

### Remove Member from Workspace

```
DELETE /api/v1/workspaces/{workspace_id}/memberships/{membership_id}/

Authentication: Required (Bearer token)
Permission: Admin or Owner

Response (204 No Content):
(empty response)

Errors (403):
  - User is not admin/owner of workspace
  - Attempting to remove the last owner

Errors (404):
  - Membership not found
  - Workspace not found

Errors (401):
  - No valid authentication token
```

---

## Health Check Endpoint

### System Health

```
GET /api/v1/health/

Authentication: Not required

Response (200 OK):
{
  "status": "ok",
  "services": {
    "database": "ok",
    "redis": "ok"
  }
}

Response (503 Service Unavailable):
{
  "status": "degraded",
  "services": {
    "database": "ok",
    "redis": "failed"
  }
}
```

---

## Authentication

### Bearer Token Format

All authenticated endpoints require:

```
Authorization: Bearer <access_token>
```

Example:
```bash
curl -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc..." \
     http://localhost:8000/api/v1/auth/me/
```

### Token Details

**Access Token**:
- Lifetime: 60 minutes
- Used for authenticated requests
- Obtained from login/register/refresh

**Refresh Token**:
- Lifetime: 7 days
- Used to get new access token
- Obtained from login/register

---

## Permission Levels

| Role | Workspace Detail | Modify Workspace | List Members | Add Members | Edit Content | View Content |
|------|------------------|------------------|--------------|-------------|--------------|--------------|
| OWNER | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| EDITOR | ✅ | ❌ | ✅ | ❌ | ✅ | ✅ |
| VIEWER | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ |

---

## Error Responses

### Standard Error Format

```json
{
  "error": "Error message describing what went wrong",
  "detail": "Additional details if applicable"
}
```

Or field-specific errors:

```json
{
  "email": ["This field may not be blank."],
  "password": ["Ensure this field has at least 8 characters."]
}
```

### HTTP Status Codes Used

- **200 OK**: Successful GET/PATCH
- **201 Created**: Successful POST (resource created)
- **204 No Content**: Successful DELETE
- **400 Bad Request**: Invalid input, validation error
- **401 Unauthorized**: Missing or invalid authentication
- **403 Forbidden**: Authenticated but lacking permission
- **404 Not Found**: Resource doesn't exist or user lacks access
- **503 Service Unavailable**: Database or Redis unavailable

---

## Rate Limiting

Authentication endpoints have rate limiting configured:

```
/api/v1/auth/register/   - Throttled
/api/v1/auth/login/      - Throttled
/api/v1/auth/refresh/    - Throttled
```

Exceeding rate limits returns: **429 Too Many Requests**

---

## CORS Configuration

Frontend origin is whitelisted:

```
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

(Configured from environment variable)

---

## Base URL

All endpoints are under:

```
http://localhost:8000/api/v1/
```

Production:

```
https://api.yourdomain.com/api/v1/
```
