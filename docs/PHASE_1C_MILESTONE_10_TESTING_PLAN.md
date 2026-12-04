# PHASE 1C — MILESTONE 10: TESTING & VALIDATION

## Overview

This document provides the comprehensive testing plan for MILESTONE 10 of Phase 1C implementation.

**Status**: Ready to execute
**Estimated Duration**: 4-7 hours
**Risk Level**: LOW (all implementation complete, testing only)

---

## Checklist

- [ ] Environment Setup Verification
- [ ] Backend Service Health
- [ ] Frontend Build & TypeScript
- [ ] Authentication Flow Testing
- [ ] Security Verification
- [ ] Dashboard & Navigation
- [ ] Workspace Integration
- [ ] Error Handling
- [ ] Performance Testing
- [ ] Cross-Browser Testing
- [ ] Final Code Review
- [ ] Documentation Update

---

## 1. ENVIRONMENT SETUP VERIFICATION

### 1.1 Check Project Structure

```bash
# Verify frontend structure
ls -la frontend/src/
# Should contain: app/, components/, hooks/, lib/, types/, public/

# Verify backend structure  
ls -la backend/apps/
# Should contain: accounts/, workspaces/, common/

# Verify Docker configuration
ls -la | grep -E "docker|compose|env"
# Should contain: docker-compose.yml, Dockerfile.*, .env.example
```

### 1.2 Check Dependencies

**Frontend**:
```bash
cd frontend
npm list react next typescript tailwindcss
# React 19.3.0+, Next.js 16.4.6+, TypeScript 5.6.3+, Tailwind 4.3.3+
```

**Backend**:
```bash
cd backend
pip list | grep -E "django|djangorest|psycopg|redis|celery"
# Django 5.2+, djangorestframework, psycopg2, redis, celery
```

### 1.3 Environment Variables

```bash
# Frontend: Create .env.local
cat > frontend/.env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=Viralora AI
EOF

# Backend: .env should already exist
# Check key variables are set:
grep -E "DEBUG|SECRET_KEY|DATABASE_URL|CORS_ALLOWED_ORIGINS" backend/.env
```

**Expected output**:
- DEBUG=true (or false for production)
- SECRET_KEY=... (not shown for security)
- DATABASE_URL=postgresql://... (not shown for security)
- CORS_ALLOWED_ORIGINS=http://localhost:3000

---

## 2. BACKEND SERVICE HEALTH

### 2.1 Start Backend Services

**Option A: Docker Compose**
```bash
docker-compose up -d postgres redis backend
docker-compose logs -f backend
```

**Option B: Local Development**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
python manage.py migrate
python manage.py runserver
```

**Expected output**:
```
Starting development server at http://127.0.0.1:8000/
Quit the server with CONTROL-C.
```

### 2.2 Verify Services are Running

```bash
# Backend health
curl -s http://localhost:8000/api/v1/health/ | jq .
# Expected: {"status": "ok"}

# PostgreSQL connection
docker-compose logs postgres | tail -20
# Should show successful startup

# Redis connection
docker-compose logs redis | tail -20
# Should show ready to accept connections
```

### 2.3 Run Backend Tests

```bash
cd backend

# Run all tests
python manage.py test

# Expected output:
# Ran XX tests in X.XXXs
# OK
```

**Key test categories**:
- Authentication tests
- Workspace tests
- Permission tests
- API endpoint tests

---

## 3. FRONTEND BUILD & TYPESCRIPT

### 3.1 TypeScript Type Checking

```bash
cd frontend
npm run typecheck
```

**Expected output**:
```
✓ Type checking completed successfully
```

**If errors occur**:
```bash
# Show errors
npm run typecheck -- --verbose

# Fix and re-run
npm run typecheck
```

### 3.2 ESLint Verification

```bash
cd frontend
npm run lint
```

**Expected output**:
```
✓ No eslint errors found
```

### 3.3 Production Build

```bash
cd frontend
npm run build
```

**Expected output**:
```
Route (kind)                                      Size     First Load JS
○ /                                              ...
├ ○ /(auth)/login                               ...
├ ○ /(auth)/register                            ...
├ ○ /(dashboard)/dashboard                      ...
├ ○ /(dashboard)/dashboard/profile              ...
└ ○ /(dashboard)/dashboard/settings             ...

○ Static (Prerendered) Routes
├ /favicon.ico
└ /robots.txt

✓ Build succeeded
```

---

## 4. AUTHENTICATION FLOW TESTING

### 4.1 Frontend Start

```bash
cd frontend
npm run dev
```

**Expected output**:
```
  ▲ Next.js 16.4.6
  - Local:        http://localhost:3000
  ✓ Ready in 1.23s
```

### 4.2 Manual Registration Test

**Steps**:
1. Open browser to http://localhost:3000
2. Click "Create one" link on login page
3. Fill registration form:
   - First Name: John
   - Last Name: Doe
   - Email: john.doe@example.com
   - Password: TestPassword123!
   - Confirm: TestPassword123!
4. Click "Create Account"

**Expected behavior**:
- ✅ Form validates in real-time
- ✅ No validation errors
- ✅ Loading spinner shows during submission
- ✅ Redirects to /dashboard after success
- ✅ User is logged in (name appears in sidebar)
- ✅ Dashboard welcome message shows "Welcome back, John!"

**Expected backend logs**:
```
POST /api/v1/auth/register/ 201 Created
```

### 4.3 Session Persistence

**Steps**:
1. User is on /dashboard (from previous test)
2. Refresh page (Ctrl+R or Cmd+R)

**Expected behavior**:
- ✅ Dashboard still visible
- ✅ No redirect to /login
- ✅ User name still visible in sidebar
- ✅ No loading/spinning state
- ✅ Session restored automatically

**Expected backend logs**:
```
GET /api/v1/auth/me/ 200 OK
```

### 4.4 Logout Test

**Steps**:
1. Click user menu in sidebar (top right)
2. Click "Logout"

**Expected behavior**:
- ✅ Cookies cleared
- ✅ Redirects to /login
- ✅ Access token cookie removed
- ✅ Refresh token cookie removed
- ✅ Cannot access /dashboard without login

**Expected backend logs**:
```
POST /api/v1/auth/logout/ 200 OK
```

**Verify in browser DevTools**:
```
Application > Cookies
# access_token_* and refresh_token_* should be GONE
```

### 4.5 Login Test (After Logout)

**Steps**:
1. At /login page (after logout)
2. Fill login form:
   - Email: john.doe@example.com
   - Password: TestPassword123!
3. Click "Sign In"

**Expected behavior**:
- ✅ Form validates
- ✅ Loading spinner shows
- ✅ Redirects to /dashboard
- ✅ Cookies set (HttpOnly, not visible in JS)
- ✅ Dashboard loads correctly

**Expected backend logs**:
```
POST /api/v1/auth/login/ 200 OK
SET-COOKIE: access_token_*=...; HttpOnly; Secure; Path=/; SameSite=...
SET-COOKIE: refresh_token_*=...; HttpOnly; Secure; Path=/; SameSite=...
```

### 4.6 Invalid Credentials Test

**Steps**:
1. At /login page
2. Fill form with wrong credentials:
   - Email: john.doe@example.com
   - Password: WrongPassword123!
3. Click "Sign In"

**Expected behavior**:
- ✅ Error message shows: "Invalid email or password"
- ✅ No redirect
- ✅ No cookies set
- ✅ User remains on login page

**Expected backend logs**:
```
POST /api/v1/auth/login/ 401 Unauthorized
```

### 4.7 Inactive User Test

**Steps**:
1. Create a test user in Django admin
2. Set is_active=False
3. Try to login with that user

**Expected behavior**:
- ✅ Login rejected
- ✅ Error message shows appropriate message
- ✅ No cookies set

---

## 5. SECURITY VERIFICATION

### 5.1 CSRF Token Protection

**Steps**:
1. Open browser DevTools (F12)
2. Go to Application > Cookies
3. Register a new user (triggers form submission)

**Expected behavior**:
- ✅ CSRF token sent in X-CSRFToken header
- ✅ CSRF cookie present
- ✅ Request succeeds

**Verify in Network tab**:
```
Headers:
  X-CSRFToken: <token>
  Content-Type: application/json
```

### 5.2 No JWT Tokens in Response Bodies

**Steps**:
1. Open browser DevTools (F12)
2. Go to Network tab
3. Login

**Expected behavior**:
- ✅ POST /api/v1/auth/login/ response contains:
  ```json
  {}
  ```
  NOT:
  ```json
  {
    "access": "eyJ...",
    "refresh": "eyJ..."
  }
  ```

### 5.3 HttpOnly Cookies Verification

**Steps**:
1. Open browser DevTools (F12)
2. Go to Application > Cookies
3. Look for access_token_* and refresh_token_*

**Expected behavior**:
- ✅ Cookies exist
- ✅ HttpOnly checkbox is CHECKED
- ✅ Secure checkbox is checked (in production)
- ✅ SameSite is set to appropriate value
- ✅ Cannot access via JavaScript: `document.cookie` does NOT show these cookies

**Verify via Console**:
```javascript
// Try to access tokens via JS
document.cookie
// Should NOT contain access_token or refresh_token
```

### 5.4 Credentials Configuration

**Steps**:
1. Open browser DevTools (F12)
2. Go to Network tab
3. Make any authenticated request (e.g., GET /api/v1/auth/me/)

**Expected behavior**:
- ✅ Request has `credentials: include` behavior
- ✅ Cookies sent automatically
- ✅ CORS headers allow credentials

**Verify in Network > Request Headers**:
```
Cookie: access_token_*=...; refresh_token_*=...
```

### 5.5 Cross-Origin Protection

**Steps**:
1. Try to fetch API from different origin (use curl)
   ```bash
   curl -X POST http://localhost:8000/api/v1/auth/login/ \
     -H "Origin: http://attacker.com" \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"test"}'
   ```

**Expected behavior**:
- ✅ Request fails with CORS error (or appropriate rejection)
- ✅ No credentials exposed
- ✅ Backend rejects cross-origin requests

### 5.6 Token Expiration

**Steps**:
1. Login successfully
2. Wait for access token to expire (default: 5 minutes in development)
   OR manually manipulate token TTL in Django settings for testing
3. Try to access protected endpoint (e.g., GET /api/v1/auth/me/)

**Expected behavior**:
- ✅ Expired token rejected (401)
- ✅ Automatic refresh triggered (if implemented)
- ✅ New access token obtained
- ✅ Request retried with new token

**Note**: May need to adjust token TTL in settings for testing.

---

## 6. DASHBOARD & NAVIGATION

### 6.1 Dashboard Page

**Steps**:
1. Login and navigate to /dashboard
2. Observe page content

**Expected behavior**:
- ✅ Welcome message shows user name: "Welcome back, John!"
- ✅ Quick stats visible (placeholder values acceptable)
- ✅ Feature cards displayed
- ✅ No console errors

### 6.2 Sidebar Navigation

**Steps**:
1. At /dashboard
2. Check sidebar

**Expected behavior**:
- ✅ Sidebar visible on left
- ✅ User menu at top showing name/email
- ✅ Navigation items visible:
  - Dashboard
  - Profile
  - Settings
- ✅ Logout button at bottom

### 6.3 Navigate to Profile Page

**Steps**:
1. Click "Profile" in sidebar
2. Observe /dashboard/profile

**Expected behavior**:
- ✅ URL changes to /dashboard/profile
- ✅ Profile page loads
- ✅ Current user info displayed
- ✅ Edit form available
- ✅ No loading spinner

### 6.4 Edit Profile

**Steps**:
1. At /dashboard/profile
2. Update first name: "Jane"
3. Click "Save Changes"

**Expected behavior**:
- ✅ Loading spinner shows
- ✅ Success message appears
- ✅ Changes persist (reload page, still shows "Jane")
- ✅ Backend returns 200 OK

**Expected backend logs**:
```
PATCH /api/v1/auth/me/ 200 OK
```

### 6.5 Navigate to Settings Page

**Steps**:
1. Click "Settings" in sidebar
2. Observe /dashboard/settings

**Expected behavior**:
- ✅ URL changes to /dashboard/settings
- ✅ Settings page loads
- ✅ Sections visible:
  - Account Settings
  - Privacy Settings
  - Billing Settings
  - Workspace Settings

### 6.6 Sidebar Responsive Behavior

**Steps** (Desktop):
1. At /dashboard
2. Sidebar visible and functional

**Steps** (Mobile - 375px width):
1. Open DevTools in mobile mode (F12 > toggle mobile)
2. Set width to 375px
3. Navigate to /dashboard

**Expected behavior**:
- ✅ Sidebar still accessible (may be collapsed/hamburger menu)
- ✅ Dashboard content readable
- ✅ No horizontal scrolling
- ✅ Touch-friendly buttons

---

## 7. WORKSPACE INTEGRATION

### 7.1 Workspace Selector

**Steps**:
1. At /dashboard (logged in)
2. Look for workspace selector in sidebar

**Expected behavior**:
- ✅ Workspace dropdown visible
- ✅ Current workspace displayed
- ✅ Shows workspace name or "My Workspace"

### 7.2 Workspace List API

**Steps**:
1. User is logged in
2. Click workspace selector dropdown

**Expected behavior**:
- ✅ Dropdown shows available workspaces
- ✅ At least one workspace listed (created on registration)
- ✅ Current workspace is highlighted/selected

**Expected backend logs**:
```
GET /api/v1/workspaces/ 200 OK
```

### 7.3 Workspace Persistence

**Steps**:
1. At /dashboard with workspace selected
2. Reload page (Ctrl+R)
3. Check workspace selector

**Expected behavior**:
- ✅ Same workspace still selected
- ✅ Selection persisted in sessionStorage
- ✅ No API call needed to restore selection

---

## 8. ERROR HANDLING

### 8.1 Network Error - Registration

**Steps**:
1. Stop backend: `docker-compose stop backend`
2. At /register page
3. Fill form and submit

**Expected behavior**:
- ✅ Error message shows: "Failed to create account. Please try again."
- ✅ Form not cleared (user can retry)
- ✅ No crash or unhandled exception
- ✅ Check console for meaningful error (not user-visible)

### 8.2 Network Error - Login

**Steps**:
1. Backend stopped
2. At /login page
3. Submit login form

**Expected behavior**:
- ✅ Error message shows
- ✅ Form preserved
- ✅ No crash

### 8.3 Protected Route - No Auth

**Steps**:
1. Backend running
2. Clear cookies manually (DevTools > Application > Cookies > Delete all)
3. Navigate to http://localhost:3000/dashboard

**Expected behavior**:
- ✅ Redirects to /login
- ✅ ProtectedRoute component works
- ✅ No 500 error

### 8.4 Invalid Route

**Steps**:
1. Navigate to http://localhost:3000/nonexistent

**Expected behavior**:
- ✅ 404 page shown (or redirect to home)
- ✅ No crash

---

## 9. PERFORMANCE TESTING

### 9.1 Frontend Build Time

```bash
cd frontend
time npm run build
```

**Expected**: Build completes in < 10 seconds

### 9.2 Page Load Time

**Steps**:
1. Open DevTools (F12)
2. Go to Network tab
3. Navigate to http://localhost:3000
4. Check "DOMContentLoaded" and "Load" times

**Expected**:
- DOMContentLoaded: < 2 seconds
- Load: < 3 seconds

### 9.3 API Response Time

**Steps**:
1. Network tab open
2. Login

**Expected**:
- POST /api/v1/auth/login/: < 500ms
- GET /api/v1/auth/me/: < 300ms
- GET /api/v1/workspaces/: < 500ms

### 9.4 Bundle Size

```bash
cd frontend
npm run build
# Check output for bundle size information
```

**Expected**: Total JS < 300KB (gzipped)

---

## 10. CROSS-BROWSER TESTING

### 10.1 Chrome/Edge (Chromium)

**Steps**:
1. Open http://localhost:3000 in Chrome or Edge
2. Run through authentication flow
3. Check DevTools for errors

**Expected**: No errors, full functionality

### 10.2 Firefox

**Steps**:
1. Open http://localhost:3000 in Firefox
2. Run through authentication flow
3. Check console for errors

**Expected**: No errors, full functionality

### 10.3 Safari (if available)

**Steps**:
1. Open http://localhost:3000 in Safari
2. Run through authentication flow
3. Check console for errors

**Expected**: No errors, full functionality

---

## 11. RESPONSIVE DESIGN TESTING

### 11.1 Mobile (375px - iPhone SE)

**Steps**:
1. F12 > Toggle device toolbar (Ctrl+Shift+M)
2. Set viewport to 375x667
3. Navigate through all pages

**Expected**:
- ✅ All content readable
- ✅ No horizontal scrolling
- ✅ Touch-friendly buttons
- ✅ Forms usable on mobile

### 11.2 Tablet (768px - iPad)

**Steps**:
1. Set viewport to 768x1024
2. Navigate through all pages

**Expected**:
- ✅ Sidebar may change layout
- ✅ All content accessible
- ✅ Proper spacing on medium screens

### 11.3 Desktop (1920px)

**Steps**:
1. Set viewport to 1920x1080
2. Navigate through all pages

**Expected**:
- ✅ All content properly laid out
- ✅ No excessive whitespace
- ✅ Professional appearance

---

## 12. FINAL CODE REVIEW

### 12.1 Frontend Code Quality

```bash
cd frontend

# Type checking
npm run typecheck
# Expected: ✓ 0 errors

# Linting
npm run lint
# Expected: ✓ 0 errors

# Build
npm run build
# Expected: ✓ Build successful
```

### 12.2 No Secrets Exposed

**Check for hardcoded secrets**:
```bash
grep -r "SECRET" frontend/
grep -r "PASSWORD" frontend/
grep -r "TOKEN" frontend/src/

# Should only find in comments or generic references
# Not actual secret values
```

### 12.3 Git Status

```bash
cd frontend
git status
# Check for:
# - Accidental additions (.env files, node_modules)
# - Modified files (should only be intentional changes)
# - Deleted files (should none)
```

---

## 13. TEST RESULTS SUMMARY

Create a test results document:

```markdown
# Phase 1C Testing Results

## Test Date
[Date and time]

## Environment
- Node.js: [version]
- Next.js: 16.4.6
- Python: [version]
- Django: 5.2.19
- PostgreSQL: 16
- Redis: 7

## Test Results

### Authentication
- [ ] Registration: PASS/FAIL
- [ ] Login: PASS/FAIL
- [ ] Logout: PASS/FAIL
- [ ] Session Persistence: PASS/FAIL
- [ ] Invalid Credentials: PASS/FAIL

### Security
- [ ] CSRF Protection: PASS/FAIL
- [ ] No JWT in Response: PASS/FAIL
- [ ] HttpOnly Cookies: PASS/FAIL
- [ ] Credentials Configuration: PASS/FAIL
- [ ] Cross-Origin Protection: PASS/FAIL

### Dashboard
- [ ] Dashboard Load: PASS/FAIL
- [ ] Sidebar Navigation: PASS/FAIL
- [ ] Profile Page: PASS/FAIL
- [ ] Settings Page: PASS/FAIL

### Workspace
- [ ] Workspace Selector: PASS/FAIL
- [ ] Workspace List: PASS/FAIL
- [ ] Workspace Persistence: PASS/FAIL

### Error Handling
- [ ] Network Errors: PASS/FAIL
- [ ] Protected Routes: PASS/FAIL
- [ ] Invalid Routes: PASS/FAIL

### Performance
- [ ] Build Time: [X]s
- [ ] Page Load: [X]ms
- [ ] API Response: [X]ms
- [ ] Bundle Size: [X]KB

### Browsers
- [ ] Chrome: PASS/FAIL
- [ ] Firefox: PASS/FAIL
- [ ] Safari: PASS/FAIL (if available)

### Responsive
- [ ] Mobile (375px): PASS/FAIL
- [ ] Tablet (768px): PASS/FAIL
- [ ] Desktop (1920px): PASS/FAIL

## Issues Found
[List any issues found and their severity]

## Recommendation
[ ] Ready for approval
[ ] Ready with minor fixes
[ ] Needs significant work

## Sign-off
Tested by: [Name]
Date: [Date]
```

---

## 14. EXECUTION TIMELINE

### Phase 1: Setup (30 minutes)
- [ ] Check project structure
- [ ] Verify dependencies
- [ ] Set up environment variables
- [ ] Start backend services

### Phase 2: Building (20 minutes)
- [ ] TypeScript check
- [ ] ESLint verification
- [ ] Production build
- [ ] Start frontend

### Phase 3: Authentication (1-2 hours)
- [ ] Manual registration test
- [ ] Session persistence
- [ ] Logout test
- [ ] Login test
- [ ] Invalid credentials
- [ ] Token tests

### Phase 4: Security (1 hour)
- [ ] CSRF verification
- [ ] JWT token verification
- [ ] HttpOnly cookies
- [ ] Credentials configuration
- [ ] Cross-origin protection
- [ ] Token expiration

### Phase 5: Features (1 hour)
- [ ] Dashboard page
- [ ] Sidebar navigation
- [ ] Profile page
- [ ] Settings page
- [ ] Workspace integration

### Phase 6: Advanced (1-2 hours)
- [ ] Error handling
- [ ] Performance testing
- [ ] Cross-browser testing
- [ ] Responsive design
- [ ] Code review

### Phase 7: Finalization (30 minutes)
- [ ] Create test results document
- [ ] Final verification
- [ ] Approval decision

---

## 15. SUCCESS CRITERIA

**All the following must be true**:

✅ All authentication flows work end-to-end
✅ No unhandled JavaScript errors in browser console
✅ No unhandled Python errors in backend logs
✅ Zero TypeScript compilation errors
✅ CSRF tokens properly sent and validated
✅ No JWT tokens in response bodies
✅ No JWT tokens accessible via JavaScript
✅ HttpOnly cookies set correctly
✅ Session persists across page refresh
✅ Logout properly clears cookies and tokens
✅ Protected routes redirect to login when not authenticated
✅ Dashboard loads and displays correctly
✅ All form validations work
✅ All API endpoints return expected responses
✅ Performance metrics within acceptable ranges
✅ Application works on all tested browsers
✅ Application is responsive on mobile/tablet/desktop

---

## 16. ISSUES TRACKER

| Issue | Severity | Status | Notes |
|-------|----------|--------|-------|
| [Issue description] | CRITICAL/HIGH/MEDIUM/LOW | OPEN/FIXED/WONTFIX | [Details] |

---

## 17. NEXT STEPS AFTER TESTING

1. ✅ All tests pass
2. ✅ Create final test report
3. ✅ Verify no unintended changes
4. ✅ Code review pass
5. ✅ Security review pass
6. ✅ Ready for Phase 2

---

**Testing in progress...**
