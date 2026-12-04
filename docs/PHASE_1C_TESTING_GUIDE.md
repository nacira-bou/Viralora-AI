# PHASE 1C TESTING GUIDE

## Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Port 3000 (frontend), 8000 (backend), 5432 (PostgreSQL), 6379 (Redis) available
- Git repository with Viralora AI code

### Starting the Full Stack

```bash
cd viralora
docker-compose up -d
```

This starts:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

Wait 10-15 seconds for services to initialize.

### Stopping Everything

```bash
docker-compose down
```

---

## TESTING AUTHENTICATION FLOW

### Test 1: Complete Registration and Login Flow

**Step 1: Navigate to Registration**
```
1. Open http://localhost:3000
2. Click "Create one" link or navigate to http://localhost:3000/register
```

**Step 2: Register New User**
```
Fill in:
- First Name: John
- Last Name: Doe
- Email: john@example.com
- Password: SecurePassword123!
- Confirm Password: SecurePassword123!

Click "Create Account"
```

**Expected Result**:
- ✅ Redirect to /dashboard
- ✅ Sidebar shows "John Doe" and "john@example.com"
- ✅ Dashboard displays welcome message
- ✅ HttpOnly cookies set (check DevTools)

**Step 3: Logout**
```
Click "Logout" button in sidebar
```

**Expected Result**:
- ✅ Redirect to /login
- ✅ AuthProvider state cleared
- ✅ Cookies cleared

**Step 4: Login with Registered User**
```
Navigate to http://localhost:3000/login

Fill in:
- Email: john@example.com
- Password: SecurePassword123!

Click "Sign In"
```

**Expected Result**:
- ✅ Redirect to /dashboard
- ✅ Same user data displayed
- ✅ Cookies restored

**Step 5: Test Session Persistence**
```
1. Refresh the page (Ctrl+R or Cmd+R)
2. Wait 2-3 seconds for auth check
```

**Expected Result**:
- ✅ Dashboard remains accessible
- ✅ User data still displayed
- ✅ No redirect to login

---

## TESTING CSRF PROTECTION

### Verify CSRF Token is Sent

**In Browser DevTools (F12 or Cmd+Option+I)**:

1. Open Network tab
2. Clear network log
3. Navigate to /register
4. Fill registration form
5. Submit

**Check Network Log**:
- Look for POST request to `/api/v1/auth/register/`
- Click on request → Headers tab
- Verify: `X-CSRFToken: <token-value>` is present
- Verify: `Cookie` includes csrf token

**Expected**:
- ✅ X-CSRFToken header present
- ✅ CSRF cookie set
- ✅ Request succeeds with 201 status

---

## TESTING WORKSPACE SELECTOR

### Step 1: Ensure Workspace Exists

Backend should have created a default workspace during registration.

**Verify in Backend** (optional):
```bash
docker-compose exec backend python manage.py shell

>>> from apps.workspaces.models import Workspace
>>> Workspace.objects.all()
<QuerySet [<Workspace: My Creative Studio>]>
```

### Step 2: Check Workspace Selector

**On Dashboard**:
1. Look at sidebar
2. See workspace selector showing "My Creative Studio"
3. Click dropdown arrow
4. Should show workspace name and member count

**Expected**:
- ✅ Workspace selector visible
- ✅ Current workspace displayed
- ✅ Dropdown functional
- ✅ Shows workspace name and description

---

## TESTING PROFILE MANAGEMENT

### Step 1: Navigate to Profile Page

```
1. Click "Profile" in sidebar
2. Verify redirect to /dashboard/profile
```

**Expected**:
- ✅ Profile page loads
- ✅ Current user info displayed
- ✅ Avatar with initials shown
- ✅ Account info section shows registration date

### Step 2: Edit Profile

```
1. Clear First Name field
2. Enter: "Jane"
3. Clear Last Name field
4. Enter: "Smith"
5. Click "Save Changes"
```

**Expected**:
- ✅ Loading spinner on button
- ✅ Success message appears
- ✅ Profile updates in sidebar
- ✅ Message disappears after 3 seconds

### Step 3: Test Page Refresh

```
1. After profile update, refresh page (Ctrl+R)
2. Wait for dashboard to load
3. Check profile page
```

**Expected**:
- ✅ Changes persisted
- ✅ Database updated
- ✅ Sidebar reflects new name

---

## TESTING ERROR HANDLING

### Test 1: Invalid Login Credentials

```
1. Navigate to /login
2. Enter: Email = "wrong@example.com", Password = "anypassword"
3. Click "Sign In"
```

**Expected**:
- ✅ 401 Unauthorized error
- ✅ Message shows: "Invalid email or password"
- ✅ Error displayed in red alert
- ✅ Form not submitted

### Test 2: Password Mismatch on Registration

```
1. Navigate to /register
2. Fill in all fields
3. Enter different passwords in "Password" and "Confirm Password"
4. Click "Create Account"
```

**Expected**:
- ✅ Client-side validation triggers
- ✅ Error shown: "Passwords do not match"
- ✅ Request not sent to backend
- ✅ Form remains open

### Test 3: Duplicate Email on Registration

```
1. Register with: test@example.com
2. Try to register again with same email
```

**Expected**:
- ✅ 400 Bad Request
- ✅ Error message shows duplicate email
- ✅ Error displayed under email field

---

## TESTING RESPONSIVE DESIGN

### Mobile (375px width)

```
1. Open DevTools (F12)
2. Click device toggle (phone icon)
3. Select "iPhone SE" or similar
4. Test all pages
```

**Expected Behavior**:
- ✅ Sidebar collapses or becomes drawer
- ✅ Forms stack vertically
- ✅ Buttons full width on mobile
- ✅ Text readable without horizontal scroll
- ✅ No layout breaks

### Tablet (768px width)

```
1. Select "iPad" or similar
2. Test pages
```

**Expected**:
- ✅ Sidebar may adjust width
- ✅ Grid layouts adapt
- ✅ Forms responsive
- ✅ All content visible

### Desktop (1920px width)

```
1. No device emulation
2. Maximize browser window
3. Test pages
```

**Expected**:
- ✅ Full sidebar displayed
- ✅ Multi-column layouts
- ✅ Optimal spacing
- ✅ Professional appearance

---

## BROWSER COMPATIBILITY TESTING

Test in these browsers:
- ✅ Chrome/Edge (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest if available)

**Check**:
- ✅ Forms submit correctly
- ✅ Cookies work
- ✅ Styling applies correctly
- ✅ No console errors

---

## SECURITY TESTING

### Test 1: Verify No JWT in Cookies via JavaScript

**In Browser Console** (F12 → Console):

```javascript
// Try to read cookies
console.log(document.cookie)

// Should show ONLY CSRF cookie, not JWT tokens
```

**Expected**:
- ✅ Output shows no access_token or refresh_token
- ✅ Only Django CSRF cookie visible
- ✅ HttpOnly cookies not accessible

### Test 2: Verify No JWT in Response Body

**In Browser DevTools** (F12 → Network):

1. Register or login
2. Click POST request to `/api/v1/auth/register/` or `/api/v1/auth/login/`
3. Click "Response" tab
4. Check response body

**Expected Response**:
```json
{
  "user": {
    "id": "...",
    "email": "...",
    "first_name": "...",
    "last_name": "...",
    "full_name": "...",
    "is_active": true,
    "created_at": "..."
  },
  "message": "Registration successful"
}
```

**Expected**:
- ✅ No "access_token" field
- ✅ No "refresh_token" field
- ✅ No JWT anywhere in body
- ✅ Only user data returned

### Test 3: Verify credentials: include

**In DevTools** (F12 → Network):

1. Click any authenticated API request
2. Click "Headers" tab
3. Look for: `Cookie: ...`

**Expected**:
- ✅ Cookie header present
- ✅ Access token cookie sent
- ✅ CSRF cookie sent

---

## PERFORMANCE TESTING

### Page Load Speed

**Use DevTools** (F12 → Performance):

1. Record page load
2. Check metrics:
   - **First Contentful Paint**: <1s
   - **Largest Contentful Paint**: <2s
   - **Cumulative Layout Shift**: <0.1

### API Response Time

**In DevTools** (F12 → Network):

1. Perform actions
2. Check API response times:
   - Register: 200-500ms
   - Login: 200-500ms
   - Get current user: 50-100ms
   - Get workspaces: 50-100ms

---

## TROUBLESHOOTING DURING TESTING

### Issue: "Failed to connect to backend"

**Solution**:
```bash
# Check if backend is running
docker-compose ps

# Check backend logs
docker-compose logs backend

# Ensure backend is healthy
docker-compose exec backend curl http://localhost:8000/api/v1/auth/csrf-token/
```

### Issue: "CORS error" in browser console

**Solution**:
1. Check backend CORS settings in settings/base.py
2. Verify CORS_ALLOWED_ORIGINS includes http://localhost:3000
3. Restart backend: `docker-compose restart backend`

### Issue: "CSRF token missing" error

**Solution**:
1. Check if CSRF token is being fetched
2. In console: Check if X-CSRFToken header present in requests
3. Verify backend CSRF is enabled
4. Reload page and try again

### Issue: "Cookies not being set"

**Solution**:
1. Check DevTools → Application → Cookies
2. Verify domain is "localhost"
3. Check if HttpOnly flag is set
4. Verify backend is sending Set-Cookie headers
5. Check if credentials: "include" is working (it's automatic)

### Issue: Session not persisting after refresh

**Solution**:
1. Check cookies exist (DevTools → Application)
2. Try accessing /api/v1/auth/me/ manually in Network tab
3. If 401 returned: Backend session expired
4. Try login again

---

## TEST RESULTS TEMPLATE

After testing, create a report:

```markdown
# Phase 1C Testing Report

**Date**: [Date]
**Tester**: [Name]
**Environment**: Docker Compose (Local)

## Test Results

### Registration and Login
- [ ] Registration works
- [ ] Login works
- [ ] Session persists after refresh
- [ ] Logout clears session

### Profile Management
- [ ] Profile page loads
- [ ] Can edit profile
- [ ] Changes persist

### Workspace
- [ ] Workspace selector visible
- [ ] Can switch workspaces
- [ ] Default workspace created

### Security
- [ ] No JWT in localStorage
- [ ] No JWT in browser cookies (via JS)
- [ ] CSRF tokens sent
- [ ] credentials: "include" working

### Error Handling
- [ ] Invalid credentials show error
- [ ] Network errors handled
- [ ] Validation errors shown

### Responsive Design
- [ ] Mobile layout works
- [ ] Tablet layout works
- [ ] Desktop layout works

### Performance
- [ ] Page loads under 2s
- [ ] API responses under 500ms
- [ ] No console errors

## Issues Found

[List any issues here]

## Recommendation

[ ] Ready for Production
[ ] Minor Fixes Needed
[ ] Major Fixes Needed
```

---

## NEXT STEPS

After testing:

1. **If all tests pass**:
   - Document results
   - Approve Phase 1C
   - Begin Phase 2 (AI Features)

2. **If issues found**:
   - Document issues
   - Create fix tasks
   - Re-test after fixes

3. **If security issues found**:
   - Stop immediately
   - Review security audit
   - Fix issues before proceeding

---

## SUPPORT

For testing questions or issues:
1. Check the error messages in browser console
2. Check backend logs: `docker-compose logs backend`
3. Check frontend build logs: `docker-compose logs frontend`
4. Review documentation in `/docs/`

---

**Happy Testing! 🚀**
