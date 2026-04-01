# Render Deployment Guide (Chosen Platform)

This project will be deployed on Render.

## Architecture
- Frontend: Render Static Site
- Backend: Render Web Service (Node.js)
- Database: External MySQL (Railway MySQL / PlanetScale / Aiven)

Note: Render does not provide native MySQL, so use an external MySQL provider.

## 1. Push Project to GitHub
```bash
git add .
git commit -m "Prepare Render deployment"
git push origin main
```

## 2. Create MySQL Database
Create one external MySQL instance and keep these values ready:
- DB_HOST
- DB_USER
- DB_PASSWORD
- DB_NAME

## 3. Deploy Backend on Render
1. Render dashboard -> New -> Web Service
2. Connect GitHub repo
3. Configure:
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Runtime: Node 18+
4. Add environment variables:
- `DB_HOST`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME=cropcare`
- `NODE_ENV=production`
- `DATA_GOV_API_KEY` (optional)
5. Deploy and copy backend URL, e.g. `https://agriconnect-api.onrender.com`

## 4. Deploy Frontend on Render
1. Render dashboard -> New -> Static Site
2. Connect same GitHub repo
3. Configure:
- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `build`
4. Add env var:
- `REACT_APP_API_URL=https://your-backend-url.onrender.com`
5. Deploy

## 5. Staging Test Checklist
- Open frontend URL and verify load
- Signup a new user
- Login with the same user
- Check market prices page loads
- Verify backend health: `https://your-backend-url.onrender.com/market`

## 6. Production Go-Live
After staging passes:
- Add custom domain in Render (optional)
- Enable auto deploy from `main`
- Keep DB credentials only in Render Environment settings

## Quick Rollback
Render -> Service -> Events -> Redeploy previous successful deployment.
