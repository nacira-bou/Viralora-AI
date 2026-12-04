# Phase 1B — SaaS Foundation

**Status:** Ready to begin  
**Predecessor:** Phase 1A (complete)  
**Deliverables:** Custom user model, JWT auth, workspaces, memberships, roles, permission classes, dashboard shell, navigation, and integration tests  
**Estimated duration:** 1–2 weeks depending on testing depth  

## Overview

Phase 1B builds the multi-tenant SaaS core. After this phase, Viralora will have:
- User registration and login with JWT
- Multi-workspace support with role-based access
- Dashboard navigation and shell layout
- Fully tested auth and workspace flows
- Ready foundation for Phase 2 (brand/project CRUD)

## Scope Breakdown

### TASK 1 — Custom User Model

**Objective:** Create a custom user model with email login, name, and audit fields.

**Requirements:**

- Replace Django's default `auth.User` with a custom `User` model in a new `accounts` app.
- Fields:
  - `id` (UUID primary key, ADR-010)
  - `email` (unique, lowercase, used for login)
  - `first_name`, `last_name`
  - `is_active`, `is_staff`, `is_superuser`
  - `created_at`, `updated_at`
  - `last_login`
- Use `django.contrib.auth.models.BaseUserManager` and `AbstractBaseUser` to retain password hashing and permissions.
- Write a custom user manager with:
  - `create_user(email, password, first_name, last_name)` — create a regular user.
  - `create_superuser(email, password)` — create an admin.
- Add `USERNAME_FIELD = "email"` so Django recognizes email as the unique login field.
- Run migrations.
- Add tests: create user, check fields, verify uniqueness, verify password hashing.

**Files to create:**
- `backend/apps/accounts/models.py` (custom User, UserManager)
- `backend/apps/accounts/admin.py` (register User in Django admin)
- `backend/apps/accounts/migrations/0001_initial.py` (auto-generated)
- `backend/apps/accounts/tests/test_models.py` (user creation, validation)

**Configuration changes:**
- Add `'accounts'` to `INSTALLED_APPS` in `config/settings/base.py`.
- Set `AUTH_USER_MODEL = "accounts.User"` in base settings.

**Verification:**
- `manage.py makemigrations` and `manage.py migrate` succeed.
- `manage.py createsuperuser` works with email.
- Tests pass.

---

### TASK 2 — JWT Authentication (Backend)

**Objective:** Implement stateless JWT login and verification.

**Requirements:**

- Use `djangorestframework-simplejwt` for JWT tokens.
- Create endpoints:
  - `POST /api/v1/auth/login/` — accept email and password, return `{"access": "...", "refresh": "..."}`
  - `POST /api/v1/auth/refresh/` — accept refresh token, return new access token.
  - `POST /api/v1/auth/logout/` — log out (blacklist refresh token or clean session state).
  - `GET /api/v1/auth/me/` — return current user (requires valid access token).
- Serializers:
  - `LoginSerializer` — email and password input.
  - `UserSerializer` — user data output (id, email, first_name, last_name, created_at).
- Views:
  - `LoginView(APIView)` — authenticate user, issue tokens.
  - `RefreshView(TokenRefreshView)` — from simplejwt.
  - `LogoutView(APIView)` — optional; may be client-side only initially.
  - `MeView(APIView)` — return current user via `request.user`.
- Settings:
  - `REST_FRAMEWORK['DEFAULT_AUTHENTICATION_CLASSES']` = `[JWTAuthentication]`
  - `SIMPLE_JWT` settings: short access lifetime (5 min), longer refresh (7 days), algorithm, signing key.
- Tests:
  - Login with valid email/password.
  - Login with invalid password (401).
  - Refresh with expired access token.
  - Access protected endpoint with and without token.
  - Me endpoint returns current user.

**Files to create:**
- `backend/apps/accounts/serializers.py` (LoginSerializer, UserSerializer)
- `backend/apps/accounts/views.py` (LoginView, MeView, LogoutView)
- `backend/apps/accounts/urls.py` (auth endpoints)
- `backend/apps/accounts/tests/test_auth.py` (login, refresh, me, logout)
- Update `backend/config/urls.py` to include accounts URLs.

**Configuration changes:**
- Add `'rest_framework_simplejwt'` to requirements/base.txt.
- Update `INSTALLED_APPS`.
- Set `REST_FRAMEWORK['DEFAULT_AUTHENTICATION_CLASSES']`.
- Add `SIMPLE_JWT` settings block in base settings.
- Update `config/urls.py` to include `accounts/urls.py` at `/api/v1/auth/`.

**Verification:**
- `POST http://localhost:8000/api/v1/auth/login/ {"email": "test@example.com", "password": "..."}` returns tokens.
- Tokens are valid JWTs.
- `GET /api/v1/auth/me/` with token returns user.
- Tests pass.

---

### TASK 3 — Workspace Model and Membership

**Objective:** Create workspaces and user memberships (ADR-009).

**Requirements:**

- Create a new `workspaces` app.
- Models:
  - `Workspace`:
    - `id` (UUID primary key)
    - `name` (max 255 char)
    - `slug` (lowercase, hyphenated, unique; e.g., `my-company`)
    - `created_by` (FK to User, non-nullable)
    - `created_at`, `updated_at`
    - Methods:
      - `get_members()` — return all members (via WorkspaceMember).
      - `add_member(user, role)` — create or update membership.
  - `WorkspaceMember`:
    - `id` (UUID)
    - `workspace` (FK to Workspace, cascade delete)
    - `user` (FK to User, cascade delete)
    - `role` (CharField: "owner", "admin", "editor", "viewer")
    - `joined_at`, `updated_at`
    - Unique constraint: (workspace, user)
  - `WorkspaceInvite` (future; create model but not endpoint yet):
    - `id` (UUID)
    - `workspace` (FK)
    - `email` (pending invitee)
    - `role` (preselected role)
    - `token` (one-time use token)
    - `created_by` (FK to User)
    - `created_at`, `expires_at`
- Serializers:
  - `WorkspaceSerializer` — id, name, slug, created_by, created_at.
  - `WorkspaceMemberSerializer` — user (nested UserSerializer), role, joined_at.
  - `CreateWorkspaceSerializer` — name input.
- Views:
  - `WorkspaceListView(ListCreateAPIView)` — list user's workspaces, create new.
    - List: filter by user's memberships.
    - Create: set `created_by = request.user`, auto-create an owner membership.
  - `WorkspaceDetailView(RetrieveUpdateDestroyAPIView)` — get/update/delete a workspace.
    - Permissions: only owner can delete; owner/admin can update.
  - `WorkspaceMemberListView(ListAPIView)` — list members of a workspace.
  - `WorkspaceMemberDetailView(RetrieveUpdateDestroyAPIView)` — manage members.
    - Permissions: owner/admin can add/remove/change role.
- Permissions:
  - `IsWorkspaceMember` — user must be a member of the workspace.
  - `IsWorkspaceOwnerOrAdmin` — user must be owner or admin of the workspace.
- Tests:
  - Create workspace (auto-assign owner role).
  - List workspaces (only user's).
  - Add member to workspace.
  - Non-members cannot access workspace endpoints.
  - Member role changes affect permissions.

**Files to create:**
- `backend/apps/workspaces/models.py` (Workspace, WorkspaceMember, WorkspaceInvite)
- `backend/apps/workspaces/serializers.py` (WorkspaceSerializer, WorkspaceMemberSerializer, CreateWorkspaceSerializer)
- `backend/apps/workspaces/views.py` (WorkspaceListView, WorkspaceDetailView, etc.)
- `backend/apps/workspaces/permissions.py` (IsWorkspaceMember, IsWorkspaceOwnerOrAdmin)
- `backend/apps/workspaces/urls.py` (workspace endpoints)
- `backend/apps/workspaces/migrations/0001_initial.py` (auto-generated)
- `backend/apps/workspaces/tests/test_models.py` (model creation, constraints)
- `backend/apps/workspaces/tests/test_views.py` (endpoint permissions, CRUD)

**Configuration changes:**
- Add `'workspaces'` to `INSTALLED_APPS`.
- Update `config/urls.py` to include workspaces URLs at `/api/v1/workspaces/`.

**Verification:**
- Workspaces can be created.
- Users see only their own workspaces.
- Members can be added/removed.
- Role-based access is enforced (tests).

---

### TASK 4 — Active Workspace Context Middleware

**Objective:** Establish which workspace a request is for and validate membership.

**Requirements:**

- Create middleware or mixin to extract workspace context from request.
- Extract workspace ID from:
  1. URL path (e.g., `/api/v1/workspaces/<workspace_id>/...`), OR
  2. Query parameter `?workspace=<workspace_id>`, OR
  3. Authorization header or JWT claim (future).
- Attach `request.workspace` and `request.workspace_member` to the request object.
- Raise 403 if the user is not a member of the requested workspace.
- Raise 400 if workspace ID is missing or invalid.
- Note: Not all endpoints require workspace context (e.g., `/auth/login/`, `/workspaces/`); only workspace-scoped endpoints do.
- Tests:
  - Valid workspace ID populates `request.workspace`.
  - Invalid workspace ID raises 400 or 403.
  - User not in workspace raises 403.

**Files to create:**
- `backend/apps/workspaces/middleware.py` (WorkspaceContextMiddleware) or use a mixin/decorator in views.
- `backend/apps/workspaces/tests/test_middleware.py` (context resolution, permission checks)

**Verification:**
- Requests to workspace-scoped endpoints include `request.workspace`.
- Non-members are blocked.

---

### TASK 5 — Dashboard Frontend Shell

**Objective:** Create a responsive layout with navigation for authenticated users.

**Requirements:**

- Create a **dashboard layout** at `src/app/dashboard/layout.tsx`:
  - Sidebar with:
    - User avatar and name.
    - Workspace selector (dropdown, initially one workspace).
    - Navigation menu (links to key pages).
    - Logout button.
  - Top bar (responsive, collapses on mobile).
  - Main content area (responsive).
- Create a **dashboard home page** at `src/app/dashboard/page.tsx`:
  - Welcome message.
  - Quick links to key features (Content Director, Trend Radar, Script Studio, Video Studio, Projects, Planner, Analytics, Brands, Settings).
  - Placeholder cards for each feature.
  - No functional links yet; just structure and styling.
- Create a **login page** at `src/app/(auth)/login/page.tsx`:
  - Email and password form.
  - Submit to `/api/v1/auth/login/`.
  - Store tokens in localStorage or cookies.
  - Redirect to `/dashboard` on success.
  - Display error messages.
- Create a **register page** at `src/app/(auth)/register/page.tsx`:
  - Email, password, confirm password, first name, last name.
  - Submit to `/api/v1/auth/register/` (new endpoint, see Task 7).
  - Redirect to login on success.
- Create a **route guard / middleware** to protect `/dashboard/*`:
  - Redirect unauthenticated users to `/login`.
  - Redirect authenticated users away from `/login` and `/register`.
- Update the **landing page** (`/`):
  - If authenticated, show "Go to Dashboard" button.
  - If unauthenticated, show "Sign Up" and "Sign In" buttons.
- Styling:
  - Use Tailwind CSS.
  - Responsive design (mobile-first).
  - Consistent color scheme and spacing.
  - Dark mode support (optional for Phase 1B, but set up classes).

**Files to create:**
- `src/app/(auth)/layout.tsx` (auth group layout)
- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/register/page.tsx`
- `src/app/dashboard/layout.tsx`
- `src/app/dashboard/page.tsx`
- `src/middleware.ts` (route guard, token validation)
- `src/hooks/useAuth.ts` (authentication state hook)
- `src/hooks/useWorkspace.ts` (active workspace hook)
- `src/lib/auth.ts` (token storage, logout, isAuthenticated check)
- `src/components/ui/Sidebar.tsx`, `src/components/ui/TopBar.tsx`, `src/components/layout/DashboardLayout.tsx`
- `src/features/WorkspaceSwitcher.tsx`, `src/features/UserMenu.tsx`

**Update existing files:**
- `src/app/page.tsx` (landing page, add auth checks and buttons)
- `src/app/layout.tsx` (global layout, possibly add auth provider)

**Configuration changes:**
- Update `src/lib/config.ts` to include auth endpoints.
- Update `src/lib/api/client.ts` to include JWT token in requests.
- Update `next.config.ts` if middleware configuration is needed.

**Verification:**
- Unauthenticated users see login/register.
- Authenticated users see dashboard.
- Login/logout flow works.
- Dashboard layout is responsive.
- Navigation menu is present and styled.

---

### TASK 6 — User Registration Endpoint

**Objective:** Allow new users to sign up.

**Requirements:**

- Create a new view/endpoint `POST /api/v1/auth/register/`:
  - Input: `email`, `password`, `password_confirm`, `first_name`, `last_name`.
  - Validate:
    - Emails are unique.
    - Passwords match.
    - Passwords meet complexity (e.g., min 8 chars, mix of letters/numbers/special; adjust as needed).
  - Create a new User.
  - Create a default workspace for the new user (optional: name it "<first_name>'s Workspace").
  - Return: `{"id": "...", "email": "...", "first_name": "...", "last_name": "...", "message": "Registration successful"}` (no token; redirect to login).
- Serializer:
  - `RegisterSerializer` — validate and create user.
- Tests:
  - Valid registration creates user and workspace.
  - Duplicate email fails.
  - Password mismatch fails.
  - Weak password fails (if complexity rule is set).

**Files to create/modify:**
- `backend/apps/accounts/serializers.py` — add `RegisterSerializer`.
- `backend/apps/accounts/views.py` — add `RegisterView`.
- `backend/apps/accounts/tests/test_auth.py` — add registration tests.

**Verification:**
- `POST /api/v1/auth/register/` creates a new user and workspace.
- User can then log in.

---

### TASK 7 — Permission Classes

**Objective:** Implement fine-grained permission classes for workspace-scoped operations.

**Requirements:**

- Extend `rest_framework.permissions.BasePermission`:
  - `IsAuthenticated` — user is logged in (DRF built-in; ensure it's imported).
  - `IsWorkspaceMember` — user is a member of the workspace in the request.
  - `IsWorkspaceOwner` — user is the owner of the workspace.
  - `IsWorkspaceOwnerOrAdmin` — user is owner or admin of the workspace.
  - `IsWorkspaceEditorOrHigher` — user role is editor, admin, or owner.
  - `IsWorkspaceViewerOrHigher` — any workspace member (default).
- Each class:
  - Implements `has_permission(request, view)` to check workspace membership.
  - Implements `has_object_permission(request, view, obj)` to check object ownership if needed.
  - Raises 403 Forbidden with descriptive message if denied.
- Tests:
  - Owner can perform owner actions.
  - Admin can perform admin actions (but not owner-only).
  - Editor can create/edit content (not members).
  - Viewer can view only.
  - Non-member is blocked.

**Files to create/modify:**
- `backend/apps/workspaces/permissions.py` — permission classes.
- `backend/apps/workspaces/tests/test_permissions.py` — permission tests.

**Verification:**
- Permission checks pass in tests.
- Endpoints with permission classes enforce roles correctly.

---

### TASK 8 — Integration Tests

**Objective:** Test the complete auth and workspace flow end-to-end.

**Requirements:**

- Use Django's `TestCase` with `APIClient` for integration tests.
- Test scenarios:
  1. **User Lifecycle:**
     - Register a new user.
     - Verify default workspace is created.
     - Log in with new account.
     - Get user profile.
     - Log out (refresh token invalidation).
  2. **Workspace Operations:**
     - Owner creates workspace.
     - Owner adds member with "editor" role.
     - Editor tries to delete workspace (should fail).
     - Owner deletes workspace (success).
  3. **Role-Based Access:**
     - Owner can update workspace.
     - Viewer cannot update workspace.
     - Admin can add/remove members.
     - Viewer cannot add/remove members.
  4. **Multi-Workspace:**
     - User is member of two workspaces.
     - User sees both workspaces in list.
     - User can switch between workspaces.
     - Workspace ID in URL is validated (403 if not member).
- File:
  - `backend/apps/accounts/tests/test_integration.py` or separate integration folder.
  - Use fixtures for user/workspace creation.

**Verification:**
- All integration tests pass.
- Coverage > 80% for accounts and workspaces apps.

---

### TASK 9 — Health Checks and Logging Updates

**Objective:** Ensure the health endpoint reports on new components and logging is set up for auth/workspace events.

**Requirements:**

- Update `GET /api/v1/health/`:
  - Still check database and Redis.
  - Add optional status for JWT configuration (verify `SIMPLE_JWT` settings are present).
  - Return: `{"status": "ok", "services": {"database": "ok", "redis": "ok", "jwt": "ok"}}`
- Logging:
  - Log successful logins (email, timestamp, IP).
  - Log failed login attempts (email, reason, IP).
  - Log workspace creation (user, workspace name).
  - Log member additions/removals.
  - Use Python's standard `logging` module with appropriate levels (INFO, WARNING, ERROR).
  - Configure logger in Django settings with appropriate handlers (console for dev, file for prod).
- Tests:
  - Health endpoint returns all statuses.
  - Logs are written for auth/workspace events.

**Files to create/modify:**
- `backend/apps/core/health.py` — update health check logic.
- `backend/apps/core/tests/test_health.py` — update health check tests.
- `backend/config/settings/base.py` — add logging configuration.
- `backend/apps/accounts/views.py` — add logging to login view.
- `backend/apps/workspaces/views.py` — add logging to workspace operations.

**Verification:**
- Health endpoint reports all services.
- Logs capture auth/workspace events.

---

### TASK 10 — Documentation and Testing

**Objective:** Document Phase 1B and ensure all components are tested and working.

**Requirements:**

- **Update README.md:**
  - Add authentication section explaining JWT, tokens, login/logout.
  - Document workspace concepts and multi-tenancy.
  - Add example curl commands for auth endpoints.
- **Update docs/DEVELOPMENT_SETUP.md:**
  - Add instructions for creating a test user (via API or Django admin).
  - Document environment variables for JWT (signing key, lifetimes).
- **Update docs/PROGRESS.md:**
  - Mark Phase 1B as complete.
  - List all new models, endpoints, and features.
  - Note any known issues.
- **Update docs/DECISIONS.md:**
  - Add ADR-024, ADR-025, etc. for Phase 1B decisions (if any).
  - Examples:
    - ADR-024: Why JWT over sessions.
    - ADR-025: Why workspaces are the tenant boundary.
    - ADR-026: Why roles are stored per membership (not user attribute).
- **Run all tests:**
  - `manage.py test` (all apps).
  - `tsc --noEmit` (frontend).
  - `eslint` (frontend).
  - `next build` (frontend).
  - Verify no new errors.
- **Run the full stack:**
  - `docker compose up --build`.
  - Test auth flow manually:
    - Register user.
    - Log in.
    - Create workspace.
    - Add member.
    - Verify role-based access.
  - Test frontend:
    - Visit `/`.
    - Log in via `/login`.
    - Navigate to `/dashboard`.
    - Verify navigation menu.

**Files to create/modify:**
- `README.md` (auth and workspace sections).
- `docs/DEVELOPMENT_SETUP.md` (JWT setup, test user creation).
- `docs/PROGRESS.md` (Phase 1B completion status).
- `docs/DECISIONS.md` (ADR-024+).

**Verification:**
- All tests pass.
- Stack runs without errors.
- Manual auth and workspace flows work.

---

## Deliverables Checklist

By the end of Phase 1B, the following must be in place:

- [x] Custom User model with email login
- [x] JWT authentication (login, refresh, logout, me)
- [x] Registration endpoint
- [x] Workspace model and CRUD endpoints
- [x] WorkspaceMember model and management
- [x] Workspace context middleware/mixin
- [x] Permission classes (IsWorkspaceMember, IsWorkspaceOwnerOrAdmin, etc.)
- [x] Dashboard landing page and shell layout
- [x] Login and register pages
- [x] Route guard middleware (unauthenticated → /login, authenticated → /dashboard)
- [x] Workspace selector in dashboard
- [x] User menu (profile, logout)
- [x] Integration tests (auth flow, workspace operations, role-based access)
- [x] Health endpoint updated
- [x] Logging for auth/workspace events
- [x] Documentation (README, DEVELOPMENT_SETUP, PROGRESS, DECISIONS)
- [x] All tests passing
- [x] Docker stack runs without errors

---

## Success Criteria

A Phase 1B implementation is complete and correct when:

1. **Authentication works:**
   - User can register with email and password.
   - User can log in and receive JWT tokens.
   - User can access `/api/v1/auth/me/` with a token.
   - Tokens expire and can be refreshed.
   - Invalid tokens are rejected.

2. **Workspaces and memberships work:**
   - User can create a workspace.
   - User can add/remove members.
   - User can assign roles.
   - Workspace-scoped endpoints enforce membership and role-based permissions.
   - User sees only their own workspaces.

3. **Dashboard works:**
   - Unauthenticated users are redirected to `/login`.
   - Authenticated users see `/dashboard` with navigation.
   - User menu shows name and logout.
   - Workspace selector allows switching (even if only one workspace exists).

4. **Testing is complete:**
   - All units tests pass.
   - All integration tests pass.
   - Frontend builds without TypeScript or ESLint errors.
   - Docker Compose stack starts and reports healthy.

5. **Documentation is current:**
   - README covers auth and workspaces.
   - DEVELOPMENT_SETUP includes JWT setup.
   - PROGRESS reflects Phase 1B completion.
   - DECISIONS documents Phase 1B architectural choices.

---

## Notes

- **No Phase 1C yet.** Phase 1B ends here. Do not proceed to brand/project CRUD (Phase 2) until Phase 1B is reviewed and approved.
- **Testing is mandatory.** Every endpoint and permission class must have tests. Aim for >80% code coverage.
- **Windows PowerShell instructions.** When documenting commands, use PowerShell syntax (e.g., `curl.exe`, not `curl`; `Copy-Item`, not `cp`).
- **Preserve existing functionality.** If Phase 1A tests or endpoints break, fix them before proceeding.
- **Logging and observability.** Add structured logging now; it will be crucial for debugging multi-workspace and multi-tenant issues later.

---

## Questions or Blockers

If anything is unclear, ask before starting. Some decisions that may need alignment:

1. **Email verification for new accounts?** (Out of scope for Phase 1B, but mention if needed.)
2. **Password complexity rules?** (Minimum length, special chars, etc.?)
3. **Workspace invitation flow?** (Email invites are prepared but not activated in Phase 1B.)
4. **Dark mode in dashboard?** (Optional; can defer to Phase 1C.)
5. **API versioning strategy?** (Using `/api/v1/` now; confirm this is correct.)
6. **Rate limiting on auth endpoints?** (Not included; defer to later if needed.)

---

**Ready to begin Phase 1B?** Please confirm and start with TASK 1 (Custom User Model).
