# VIRALORA AI — Command Cheat Sheet

## 🚀 Quick Commands

### Start Application
```powershell
cd "C:\Users\CONFORT TECH\Desktop\viralora"
docker-compose up -d
```

### Stop Application
```powershell
docker-compose down
```

### View Logs
```powershell
docker-compose logs backend -f      # Backend (Django)
docker-compose logs frontend -f     # Frontend (Next.js)
docker-compose logs database -f     # PostgreSQL
docker-compose logs redis -f        # Redis
docker-compose logs -f              # All services
```

### Restart Services
```powershell
docker-compose restart              # Restart all services
docker-compose restart backend      # Restart just backend
docker-compose restart frontend     # Restart just frontend
```

### Rebuild Everything
```powershell
docker-compose down -v              # Remove containers & volumes
docker-compose up -d                # Rebuild from scratch
```

---

## 🧪 Testing

### Run Backend Tests
```powershell
docker-compose exec backend python manage.py test
```

### Run Specific Test File
```powershell
docker-compose exec backend python manage.py test accounts.tests.test_login
```

### Database Shell (Django)
```powershell
docker-compose exec backend python manage.py shell
```

### Database Shell (PostgreSQL)
```powershell
docker-compose exec database psql -U postgres
```

---

## 🔍 Debugging

### Check Service Status
```powershell
docker-compose ps                   # List all services
docker-compose logs backend -n 50   # Last 50 lines
docker-compose stats                # CPU/Memory usage
```

### Check Health
```powershell
curl http://localhost:8000/api/v1/health/        # Backend health
curl http://localhost:3001                        # Frontend
```

### View Container Details
```powershell
docker ps                           # Running containers
docker logs <container-id>          # Container logs
docker exec <container-id> <cmd>    # Run command in container
```

---

## 🌐 URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3001 | Web application |
| Backend API | http://localhost:8000 | REST API |
| Admin Panel | http://localhost:8000/admin | Django admin |
| API Docs | http://localhost:8000/api/schema | API documentation |
| Health Check | http://localhost:8000/api/v1/health/ | Service health |

---

## 👤 Demo Accounts

| Account | Email | Password |
|---------|-------|----------|
| Admin | admin@example.com | adminpassword123 |
| Demo User | test@example.com | TestPassword123! |

---

## 📱 Responsive Testing

### Open DevTools
```
Press F12 (or Ctrl+Shift+I)
```

### Toggle Responsive Mode
```
Ctrl+Shift+M (or click device icon in DevTools top-left)
```

### Test Sizes
```
iPhone 12:  390px (mobile)
iPad:       768px (tablet)
Desktop:    1920px (desktop)
4K:         2560px (ultra HD)
```

---

## 🔧 Configuration Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Docker services |
| `.env` | Environment variables |
| `frontend/next.config.js` | Next.js config |
| `backend/config/settings/base.py` | Django settings |

---

## 📚 Documentation Files

| File | Purpose | Time |
|------|---------|------|
| `QUICK_START.md` | Get started in 3 steps | 5 min |
| `docs/RESPONSIVE_TESTING_GUIDE.md` | Test responsive design | 15 min |
| `docs/PHASE_1C_FINAL_SUMMARY.md` | Project overview | 20 min |
| `docs/DEVELOPMENT_SETUP.md` | Setup guide | 20 min |
| `docs/ARCHITECTURE.md` | System design | 25 min |
| `docs/PHASE_1B_SECURITY_CORRECTIONS_REPORT.md` | Security details | 40 min |
| `docs/DOCUMENTATION_INDEX.md` | Doc reference guide | 10 min |

---

## 🛠️ Common Issues

### "Port 3001 already in use"
```powershell
# Kill the process using port 3001
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Or change the port in .env
FRONTEND_PORT=3002
```

### "Connection refused"
```powershell
# Wait for services to start (10-15 seconds)
# Or check status
docker-compose ps

# View logs
docker-compose logs
```

### "Database error"
```powershell
# Reset database
docker-compose down -v
docker-compose up -d
```

### "CSRF error 403"
```powershell
# Restart backend to load new config
docker-compose restart backend
```

---

## 🔐 Security

### Environment Variables
- **Never commit `.env`** (contains secrets)
- Use `.env.example` as template
- Keep secrets secure

### Docker Secrets
```powershell
# Never expose these:
- POSTGRES_PASSWORD
- DJANGO_SECRET_KEY
- API_KEYS
```

---

## 📊 Performance Monitoring

### Check CPU/Memory
```powershell
docker-compose stats
```

### View Build Time
```powershell
docker-compose logs frontend | grep "Built in"
```

### Database Performance
```powershell
docker-compose exec database psql -U postgres -c "SELECT * FROM pg_stat_statements;"
```

---

## 🚀 Deployment Commands

### Production Build
```powershell
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Database Backup
```powershell
docker-compose exec database pg_dump -U postgres > backup.sql
```

### Database Restore
```powershell
docker-compose exec -T database psql -U postgres < backup.sql
```

---

## 📝 Git Commands

### Create Checkpoint
```powershell
git add .
git commit -m "Phase 1C complete: responsive design & testing verified"
git push
```

### View Changes
```powershell
git status
git diff
git log --oneline -n 10
```

---

## 💾 Useful Files Location

```
viralora/
├── backend/                    # Django backend
│   ├── config/                # Settings
│   ├── apps/                  # Django apps
│   └── manage.py             # Django CLI
├── frontend/                   # Next.js frontend
│   ├── src/                   # Source code
│   ├── public/                # Static files
│   └── package.json           # Dependencies
├── docker-compose.yml         # Docker config
├── .env                       # Environment variables
├── QUICK_START.md            # Quick start guide
└── docs/                      # Documentation
```

---

## 🎯 Workflow Example

### Daily Development
```powershell
# 1. Start services
docker-compose up -d

# 2. Check logs (in separate terminal)
docker-compose logs -f

# 3. Make code changes in your editor

# 4. Test
# - For frontend: Browser automatically refreshes
# - For backend: Restart container or use --reload

# 5. Commit changes
git add .
git commit -m "Your message"
```

### Testing
```powershell
# 1. Run backend tests
docker-compose exec backend python manage.py test

# 2. Test frontend responsive design
# - Open F12
# - Toggle responsive mode (Ctrl+Shift+M)
# - Test different sizes

# 3. Manual testing
# - Open http://localhost:3001
# - Register/login/navigate
```

---

## ✅ Checklist Before Deployment

- [ ] All tests passing (66/66)
- [ ] No TypeScript errors (0)
- [ ] No ESLint warnings (0)
- [ ] No secrets in .env (use .env.example)
- [ ] CORS configured correctly
- [ ] CSRF enabled
- [ ] Cookies Secure flag set
- [ ] Database backed up
- [ ] Documentation updated
- [ ] Load tested
- [ ] Security reviewed

---

## 📞 Quick Support

### Check Health
```powershell
curl http://localhost:8000/api/v1/health/
```

### View Errors
```powershell
docker-compose logs backend | Select-String "ERROR"
docker-compose logs frontend | Select-String "error"
```

### Reset Everything
```powershell
docker-compose down -v
docker system prune
docker-compose up -d
```

---

## 🎓 Learning Resources

- **Official Docs:** See `docs/DOCUMENTATION_INDEX.md`
- **Code Examples:** See components in `src/`
- **API Endpoints:** See `backend/apps/`
- **Tests:** See `backend/apps/*/tests/`

---

**Happy Development! 🚀**

For more help, see QUICK_START.md or docs/DOCUMENTATION_INDEX.md
