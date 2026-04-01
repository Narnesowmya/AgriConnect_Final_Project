# AgriConnect - Deployment Guide 🌾

Complete guide to deploy AgriConnect (backend + frontend) to production.

## ✅ Pre-Deployment Checklist

- [x] Frontend builds successfully: `npm run build` ✅
- [x] Backend APIs tested and working (`/market`, `/login`, `/signup`) ✅
- [x] MySQL database configured with `cropcare` database ✅
- [x] All environment variables documented ✅
- [x] Crop translations in all languages (English, Hindi, Telugu, Kannada) ✅

---

## 📋 Required Environment Variables

### Backend (`.env`)
```bash
# Database Configuration
DB_HOST=<mysql_host>           # e.g., localhost or database.example.com
DB_USER=cropcare               # MySQL username
DB_PASSWORD=<mysql_password>   # MySQL password
DB_NAME=cropcare               # Database name

# Optional: Agmarknet API (for live market prices)
DATA_GOV_API_KEY=<optional>    # Get free key from https://data.gov.in

# Server Port
PORT=5000                      # Backend port (default: 5000)

# Optional: MongoDB (currently using MySQL/Sequelize)
MONGO_URI=<optional>           # Not used in current setup
```

### Frontend
```bash
REACT_APP_API_URL=http://localhost:5000  # Backend API base URL
```

---

## 🚀 Deployment Options

### **Option 1: Traditional Server (AWS/Digital Ocean/Linode)**

#### Backend Deployment
```bash
# 1. SSH into your server
ssh user@your-server.com

# 2. Install Node.js (if not already installed)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 3. Install MySQL (if not already installed)
sudo apt-get install -y mysql-server

# 4. Clone project and setup backend
git clone <your-repo> /home/user/agriconnect
cd /home/user/agriconnect/backend
npm install

# 5. Create production .env file
nano .env
# Add all required variables above

# 6. Create MySQL database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS cropcare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p -e "CREATE USER IF NOT EXISTS 'cropcare'@'localhost' IDENTIFIED BY '<password>';"
mysql -u root -p -e "GRANT ALL PRIVILEGES ON cropcare.* TO 'cropcare'@'localhost'; FLUSH PRIVILEGES;"

# 7. Install PM2 for process management
npm install -g pm2

# 8. Start backend with PM2
pm2 start server.js --name "agriconnect-backend"
pm2 startup
pm2 save

# 9. Setup Nginx reverse proxy
sudo apt-get install nginx

# Create /etc/nginx/sites-available/agriconnect
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/agriconnect /etc/nginx/sites-enabled/
sudo systemctl restart nginx

# 10. Setup SSL with LetsEncrypt
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

#### Frontend Deployment
```bash
# 1. Build production bundle
cd frontend
npm run build

# 2. Serve with static server
npm install -g serve
serve -s build -l 3000 &

# Or configure Nginx to serve static files
location / {
    root /home/user/agriconnect/frontend/build;
    try_files $uri /index.html;
}
```

---

### **Option 2: Heroku (Easiest for Beginners)**

#### Backend to Heroku
```bash
# 1. Install Heroku CLI
npm install -g heroku

# 2. Login to Heroku
heroku login

# 3. Create Heroku app
heroku create agriconnect-backend

# 4. Add MySQL database (JawsDB addon - free tier available)
heroku addons:create jawsdb:kitefin

# 5. Set environment variables
heroku config:set DB_HOST=your-jawsdb-host
heroku config:set DB_USER=your-jawsdb-user
heroku config:set DB_PASSWORD=your-jawsdb-password
heroku config:set DB_NAME=cropcare

# 6. Create Procfile in backend folder
echo "web: node server.js" > Procfile

# 7. Deploy
git push heroku main
```

#### Frontend to Vercel
```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Deploy
cd frontend
vercel

# 3. Set environment variable in Vercel dashboard
REACT_APP_API_URL=https://agriconnect-backend.herokuapp.com
```

---

### **Option 3: Docker + Digital Ocean / AWS**

#### Create Dockerfile for Backend
```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
EXPOSE 5000

CMD ["node", "server.js"]
```

#### Create Dockerfile for Frontend
```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose
```yaml
# docker-compose.yml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: cropcare
      MYSQL_USER: cropcare
      MYSQL_PASSWORD: ${DB_PASSWORD}
    ports:
      - "3306:3306"
    volumes:
      - mysql-data:/var/lib/mysql

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      DB_HOST: mysql
      DB_USER: cropcare
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: cropcare
    depends_on:
      - mysql

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    environment:
      REACT_APP_API_URL: http://localhost:5000

volumes:
  mysql-data:
```

Deploy to Digital Ocean
```bash
# 1. Create Docker context in Digital Ocean
doctl apps create --spec app.yaml

# 2. Or use docker-compose
docker-compose up -d
```

---

### **Option 4: GitHub Pages + Firebase/Netlify (Frontend Only)**

#### Deploy Frontend to Netlify
```bash
# 1. Install Netlify CLI
npm install -g netlify-cli

# 2. Build
npm run build

# 3. Deploy
netlify deploy --prod --dir=build
```

#### Deploy Backend to Firebase Functions
```bash
# 1. Install Firebase CLI
npm install -g firebase-tools

# 2. Initialize (in backend folder)
firebase init functions

# 3. Deploy
firebase deploy
```

---

## 🔒 Security Checklist

- [ ] All passwords and API keys stored in `.env` (NOT in code)
- [ ] Database user has limited privileges (only `cropcare` database)
- [ ] HTTPS/SSL enabled in production
- [ ] CORS configured to allow only your domain
- [ ] Rate limiting enabled on API endpoints
- [ ] Input validation on all forms
- [ ] No sensitive data logged
- [ ] Regular backups of MySQL database

---

## 📊 Performance Optimization

### Frontend
```bash
# Build is already optimized with:
# - Code splitting
# - Minification
# - CSS optimization (67.06 kB gzipped)
# - JS optimization (2.87 kB gzipped)
```

### Backend
```bash
# Add compression middleware
npm install compression

# Use connection pooling
# Implement caching for market prices
# Enable gzip compression in Nginx
```

### Database
```bash
# Create indexes on frequently queried fields
ALTER TABLE users ADD INDEX idx_email (email);

# Enable query caching
SET GLOBAL query_cache_type = 1;
```

---

## 📱 Scaling Strategy

### Phase 1: Single Server (Up to 1,000 users)
- Single Linux server with backend + MySQL
- Nginx for frontend
- 2GB RAM, 20GB disk minimum

### Phase 2: Separate Servers (1,000 - 10,000 users)
- Backend on one server (Node.js)
- Database on separate server (MySQL)
- Frontend on Nginx CDN (Cloudflare/CloudFront)

### Phase 3: Cloud Infrastructure (10,000+ users)
- Kubernetes for auto-scaling backend
- Managed MySQL (AWS RDS, Google Cloud SQL)
- CDN for global frontend distribution
- Load balancer (AWS ELB, Nginx)

---

## 🛠️ Troubleshooting

### Backend Won't Start
```bash
# Check if port 5000 is already in use
lsof -i :5000

# Check environment variables
cat .env

# Test database connection
mysql -u cropcare -p -h localhost cropcare -e "SELECT 1"
```

### Frontend API Calls Fail
```bash
# Check CORS in backend
# Ensure REACT_APP_API_URL matches backend URL
# Check browser console for detailed errors
```

### Database Connection Issues
```bash
# Verify MySQL is running
sudo systemctl status mysql

# Check database exists
mysql -u root -p -e "SHOW DATABASES;"

# Check user privileges
mysql -u root -p -e "SHOW GRANTS FOR 'cropcare'@'localhost';"
```

---

## 📞 Post-Deployment

1. **Monitor Logs**
   ```bash
   # View backend logs with PM2
   pm2 logs agriconnect-backend
   
   # View Nginx logs
   tail -f /var/log/nginx/access.log
   ```

2. **Setup Automated Backups**
   ```bash
   # Daily MySQL backup
   0 2 * * * mysqldump -u cropcare -p$DB_PASSWORD cropcare > /backups/cropcare-$(date +\%Y\%m\%d).sql
   ```

3. **Monitor Performance**
   - Use PM2 Plus for monitoring: `pm2 plus`
   - Setup uptime monitoring (UptimeRobot, Datadog)
   - Enable error tracking (Sentry, LogRocket)

4. **Regular Updates**
   ```bash
   # Update Node packages
   npm audit fix
   npm update
   ```

---

## 🎯 Recommended Deployment Path

For beginners: **Heroku + Vercel** (simplest)
For production: **AWS/Digital Ocean + Nginx**
For scale: **Kubernetes + Managed Database**

---

## 📚 Additional Resources

- [Node.js Deployment Guide](https://nodejs.org/en/knowledge/getting-started/nodejs-deploy-heroku/)
- [Express.js Production Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [React Deployment](https://create-react-app.dev/docs/deployment/)
- [MySQL Replication for High Availability](https://dev.mysql.com/doc/refman/8.0/en/replication.html)

---

**Last Updated:** March 28, 2026
