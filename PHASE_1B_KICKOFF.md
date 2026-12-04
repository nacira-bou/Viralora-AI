# PHASE 1B — KICKOFF & IMPLEMENTATION GUIDE
## Ready to Begin Development

**Status:** 🟢 Ready to Start  
**Phase 1A Status:** ✅ Complete and Verified  
**Scope Document:** `docs/PHASE_1B_SCOPE.md` (23 KB, comprehensive)  
**Timeline:** 1–2 weeks (depends on testing depth)

---

## Quick Start

Before beginning Phase 1B implementation:

### 1. Review Scope Document

Read `docs/PHASE_1B_SCOPE.md` in full. It contains:
- **All 10 tasks** with detailed requirements
- **Models, serializers, views, permissions** for backend
- **Frontend components and routes** for dashboard
- **Test cases and verification steps**
- **Configuration and dependencies**
- **Success criteria for each task**

### 2. Understand the 10-Task Breakdown

```
✅ TASK 1  — Custom User Model (backend)
✅ TASK 2  — JWT Authentication (backend)
✅ TASK 3  — Workspace & Membership Models (backend)
✅ TASK 4  — Workspace Context Middleware (backend)
✅ TASK 5  — Dashboard Shell & Navigation (frontend)
✅ TASK 6  — User Registration Endpoint (backend)
✅ TASK 7  — Permission Classes (backend)
✅ TASK 8  — Integration Tests (backend + frontend)
✅ TASK 9  — Health Checks & Logging (backend)
✅ TASK 10 — Documentation Updates (all)
```

### 3. Environment Setup

Ensure your development environment is ready:

```powershell
# Navigate to project
cd C:\Users\CONFORT TECH\Desktop\viralora

# Start Docker stack
docker compose up -d --build

# Verify all services are healthy
docker compose ps

# Check backend is responding
curl.exe http://localhost:8000/api/v1/health/

# Check frontend is running
Start-Process http://localhost:3000
```

### 4. Recommended Task Sequence

**Backend Tasks (must complete in this order):**
1. TASK 1 — Custom User Model (creates foundation for auth)
2. TASK 2 — JWT Auth (uses custom user model)
3. TASK 3 — Workspaces & Memberships (uses custom user model)
4. TASK 4 — Workspace Middleware (uses workspace model)
5. TASK 6 — Registration Endpoint (uses custom user model + JWT)
6. TASK 7 — Permission Classes (uses workspaces + roles)
7. TASK 9 — Health Checks & Logging (integration)

**Frontend & Testing:**
- TASK 5 — Dashboard Shell (can run in parallel with backend TASK 1–2)
- TASK 8 — Integration Tests (after all backend tasks complete)
- TASK 10 — Documentation (throughout, as work completes)

---

## Important Notes for Phase 1B

### Database Migrations

```powershell
# After each model change, generate migration
docker compose exec backend python manage.py makemigrations

# Apply migrations
docker compose exec backend python manage.py migrate

# Check for issues
docker compose exec backend python manage.py check
```

### Testing Strategy

Each task includes tests. Run them frequently:

```powershell
# Run all tests
docker compose exec backend python manage.py test --settings=config.settings.test

# Run specific app tests
docker compose exec backend python manage.py test apps.accounts --settings=config.settings.test

# Run with verbose output
docker compose exec backend python manage.py test --settings=config.settings.test -v 2
```

### Frontend Development

Frontend changes hot-reload automatically:

```powershell
# Type checking
docker compose exec frontend npm run typecheck

# Linting
docker compose exec frontend npm run lint

# Build verification
docker compose exec frontend npm run build
```

### Git Workflow

Commit frequently and reference tasks:

```powershell
# Example commits:
git add .
git commit -m "TASK 1: Create custom User model

- Add User model with email login
- Replace Django's default auth
- Add user timestamps and fields
- Tests: 3/3 passing"
```

### Docker Stack Management

```powershell
# View logs during development
docker compose logs -f backend
docker compose logs -f frontend

# Restart after major changes
docker compose restart backend

# Debug: access Django shell
docker compose exec backend python manage.py shell
```

---

## Critical Files to Know

### Backend (Django)

| File | Purpose | Modify For |
|------|---------|-----------|
| `backend/config/settings/base.py` | Core settings | INSTALLED_APPS, DATABASE, JWT config |
| `backend/apps/accounts/models.py` | User model | Custom User class (TASK 1) |
| `backend/apps/accounts/serializers.py` | User serialization | LoginSerializer, RegisterSerializer (TASK 2, 6) |
| `backend/apps/accounts/views.py` | Auth endpoints | LoginView, RegisterView, LogoutView (TASK 2, 6) |
| `backend/apps/accounts/permissions.py` | Custom permissions | Workspace permissions (TASK 7) |
| `backend/apps/workspaces/models.py` | Workspace model | Workspace, Membership, Role (TASK 3) |
| `backend/apps/workspaces/middleware.py` | Workspace context | Extract workspace from request (TASK 4) |
| `backend/config/urls.py` | URL routing | Add auth/workspace endpoints |

### Frontend (Next.js)

| File | Purpose | Modify For |
|------|---------|-----------|
| `frontend/src/app/layout.tsx` | Root layout | Add sidebar + top bar (TASK 5) |
| `frontend/src/app/page.tsx` | Landing page | Add login/register buttons (TASK 5) |
| `frontend/src/app/login/page.tsx` | Login page | Create auth UI (TASK 5) |
| `frontend/src/app/register/page.tsx` | Register page | Create signup UI (TASK 5) |
| `frontend/src/app/dashboard/layout.tsx` | Dashboard layout | Sidebar, top bar (TASK 5) |
| `frontend/src/app/dashboard/page.tsx` | Dashboard home | Main workspace view (TASK 5) |
| `frontend/src/middleware.ts` | Route guards | Protect `/dashboard/*` (TASK 5) |
| `frontend/src/lib/api/auth.ts` | Auth API calls | Login, register, refresh (TASK 2, 6) |
| `frontend/src/hooks/useAuth.ts` | Auth hook | Current user, login, logout (TASK 5) |

---

## Verification at End of Phase 1B

Before calling Phase 1B complete, verify:

### Backend
- [ ] Custom User model uses email for login (not username)
- [ ] JWT tokens are issued on login/register
- [ ] Tokens are refreshed and revoked on logout
- [ ] Workspaces are created with owner role
- [ ] Users can be invited to workspaces (endpoint exists)
- [ ] Workspace middleware extracts workspace context
- [ ] Permission classes enforce role-based access
- [ ] All tests pass (run `python manage.py test --settings=config.settings.test`)
- [ ] No Django check warnings
- [ ] Health endpoint still responds

### Frontend
- [ ] Login page accepts email + password
- [ ] Register page creates new account
- [ ] After login, redirects to `/dashboard`
- [ ] Dashboard shows current user and workspace
- [ ] Dashboard sidebar shows workspace selector
- [ ] Unauthenticated users redirected to `/login`
- [ ] TypeScript type checking passes
- [ ] No linting errors
- [ ] Build succeeds

### Integration
- [ ] API calls from frontend work (login, register, workspace fetch)
- [ ] CORS headers present on all backend responses
- [ ] Auth cookies or tokens stored in browser
- [ ] Token refresh works without re-login
- [ ] Multiple workspaces can be created and switched

---

## Common Gotchas & Solutions

### Gotcha 1: Django Custom User Model

**Problem:** Changing user model mid-project breaks migrations.  
**Solution:** Create custom user model **immediately** in TASK 1; don't modify later.  
**Check:** `AUTH_USER_MODEL = 'accounts.User'` in settings/base.py

### Gotcha 2: JWT Token Expiration

**Problem:** Tokens expire during development.  
**Solution:** Set long expiration times in development (e.g., 1 day); short in production (e.g., 15 min).  
**Check:** `SIMPLE_JWT` config in settings/base.py and settings/development.py

### Gotcha 3: Workspace Middleware Timing

**Problem:** Workspace context not available in views.  
**Solution:** Middleware must run before views; use correct middleware ordering.  
**Check:** Middleware order in settings/base.py (MIDDLEWARE list)

### Gotcha 4: CORS on Auth Endpoints

**Problem:** Frontend can't send credentials to backend.  
**Solution:** Add `CORS_ALLOW_CREDENTIALS = True` and configure origins.  
**Check:** `CORS_ALLOWED_ORIGINS` in settings/base.py

### Gotcha 5: Next.js Middleware Runs at Build Time

**Problem:** `next.config.ts` import errors.  
**Solution:** Middleware should only import safe modules; avoid Django calls.  
**Check:** Middleware imports must be from `/src/lib` or external packages

---

## Questions Before Starting?

**Common questions answered in** `docs/PHASE_1B_SCOPE.md`:

- **Q:** Should I implement email verification?  
  **A:** No, out of scope for Phase 1B. User registration is instant.

- **Q:** What password complexity rules?  
  **A:** Standard Django defaults (8+ chars, not all numeric). Enhance in Phase 1C if needed.

- **Q:** Should dark mode be in dashboard?  
  **A:** No, out of scope. Use default light theme for Phase 1B.

- **Q:** What about rate limiting on auth?  
  **A:** No, defer to Phase 1C. Add after Phase 1B.

- **Q:** How do I handle workspace invitations?  
  **A:** Invitation flow is prepared in models but endpoints don't auto-activate users. Defer to Phase 1C.

---

## Resources

| Resource | Location | Use For |
|----------|----------|---------|
| **Scope Document** | `docs/PHASE_1B_SCOPE.md` | Complete task breakdown |
| **Architecture** | `docs/ARCHITECTURE.md` | App structure and boundaries |
| **Decisions** | `docs/DECISIONS.md` | Why decisions were made |
| **Roadmap** | `docs/ROADMAP.md` | Full project timeline |
| **This Report** | `PHASE_1A_COMPLETION_REPORT.md` | Phase 1A verification |

---

## Success Criteria for Phase 1B

Phase 1B is **complete** when:

1. ✅ All 10 tasks implemented
2. ✅ All backend tests passing (40+ tests)
3. ✅ All frontend pages rendering without errors
4. ✅ Login/register flow works end-to-end
5. ✅ Workspace creation and switching works
6. ✅ Permission system enforces roles
7. ✅ Docker stack remains healthy
8. ✅ Documentation updated
9. ✅ No known blockers to Phase 2

---

## Ready? Let's Go! 🚀

1. **Review** `docs/PHASE_1B_SCOPE.md` → understand all 10 tasks
2. **Start** TASK 1 (Custom User Model) → foundation for everything
3. **Test** frequently → run tests after each task
4. **Commit** often → reference task numbers in commit messages
5. **Document** as you go → update PROGRESS.md after each task
6. **Report** when complete → provide completion report with test results

Good luck! 🎉

---

**Last Updated:** January 2025  
**Status:** 🟢 **READY TO START PHASE 1B**
