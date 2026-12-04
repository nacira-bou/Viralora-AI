# PHASE 1C — QUICK START GUIDE

## Running the Complete Application

### Prerequisites
- Docker and Docker Compose installed
- Node.js 18+ (for local development)
- Git

### Starting the Full Stack

```bash
cd viralora
docker-compose up -d
```

**Services will be available at**:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

### Stopping the Stack

```bash
docker-compose down
```

---

## Development Mode (Without Docker)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Apply migrations
python manage.py migrate

# Run development server
python manage.py runserver
```

**Backend will be at**: http://localhost:8000

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

**Frontend will be at**: http://localhost:3000

---

## Testing the Implementation

### Quick Test (5 minutes)

```bash
# 1. Open browser to http://localhost:3000
# 2. Click "Create one" to register
# 3. Fill form:
#    - First Name: John
#    - Last Name: Doe
#    - Email: test@example.com
#    - Password: TestPassword123!
# 4. Click "Create Account"
# 5. Verify redirect to dashboard
# 6. Click "Logout"
# 7. Try to login with same credentials
# 8. Verify dashboard loads again
```

### Full Testing (2-3 hours)

Follow the comprehensive guide:
```bash
cat docs/PHASE_1C_TESTING_GUIDE.md
```

---

## Build Verification

### TypeScript Check

```bash
cd frontend
npm run typecheck
```

Expected: **0 errors**

### Production Build

```bash
cd frontend
npm run build
```

Expected: **Build successful, routes generated**

### ESLint Check

```bash
cd frontend
npm run lint
```

---

## Troubleshooting

### Frontend Won't Start

```bash
cd frontend
npm install  # Reinstall dependencies
npm run dev
```

### Backend Connection Error

```bash
# Check if backend is running
docker-compose ps

# Check backend logs
docker-compose logs backend

# Restart backend
docker-compose restart backend
```

### CORS Errors

1. Check backend CORS settings in `backend/settings/base.py`
2. Verify `CORS_ALLOWED_ORIGINS` includes `http://localhost:3000`
3. Restart backend: `docker-compose restart backend`

### Database Errors

```bash
# Reset database
docker-compose down -v
docker-compose up -d
```

---

## File Locations

| Component | Location |
|-----------|----------|
| Frontend Code | `frontend/src/` |
| Backend Code | `backend/apps/` |
| Docker Compose | `docker-compose.yml` |
| Documentation | `docs/` |
| Environment | `.env` |

---

## Important URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:8000 |
| Admin | http://localhost:8000/admin/ |
| API Docs | http://localhost:8000/api/ |

---

## Environment Variables

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=Viralora AI
```

### Backend (.env)

```env
DEBUG=true
DATABASE_URL=postgresql://user:password@postgres:5432/viralora
REDIS_URL=redis://redis:6379
SECRET_KEY=your-secret-key
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

---

## NPM Scripts (Frontend)

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# TypeScript type check
npm run typecheck

# ESLint linting
npm run lint
```

---

## Django Commands (Backend)

```bash
# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run tests
python manage.py test

# Run development server
python manage.py runserver

# Django shell
python manage.py shell
```

---

## Key Features to Test

### Authentication
- [ ] Register new user
- [ ] Login with credentials
- [ ] Logout properly
- [ ] Session persists after refresh
- [ ] Invalid credentials rejected

### Profile
- [ ] View profile information
- [ ] Edit first/last name
- [ ] Save changes successfully
- [ ] Changes persist after refresh

### Dashboard
- [ ] Dashboard loads after login
- [ ] Welcome message shows user name
- [ ] Quick stats visible
- [ ] Navigation menu works
- [ ] Sidebar displays correctly

### Workspace
- [ ] Workspace selector visible
- [ ] Can switch workspaces
- [ ] Workspace persists

### Security
- [ ] No JWT in browser cookies (via JS)
- [ ] CSRF tokens sent in headers
- [ ] credentials: "include" working
- [ ] No tokens in localStorage

---

## Support

### Documentation
- `/docs/PHASE_1C_IMPLEMENTATION_COMPLETE.md` - Feature overview
- `/docs/PHASE_1C_TESTING_GUIDE.md` - Testing instructions
- `/docs/PHASE_1C_EXECUTIVE_SUMMARY.md` - Summary and next steps

### Common Issues
Check the troubleshooting section in PHASE_1C_TESTING_GUIDE.md

### Contact
Review inline code comments and git history for decisions

---

## Next Steps After Testing

1. ✅ Verify all functionality working
2. ✅ Confirm no security issues
3. ✅ Check performance is acceptable
4. ✅ Approve Phase 1C
5. ✅ Begin Phase 2 (AI Features)

---

## Deployment Checklist

Before production deployment:
- [ ] Run full test suite
- [ ] Verify security constraints
- [ ] Update environment variables
- [ ] Configure HTTPS
- [ ] Set secure cookie flags
- [ ] Enable production logging
- [ ] Configure backups
- [ ] Set up monitoring

---

**🚀 Ready to test Phase 1C Frontend!**
