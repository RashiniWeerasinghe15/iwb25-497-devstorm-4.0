# 🚀 Deployment Guide - KindPaws Pet Adoption System

This guide covers deploying the KindPaws Pet Adoption System to production environments.

## 📋 Pre-deployment Checklist

- [ ] Supabase production project created
- [ ] Database schema deployed
- [ ] Environment variables configured
- [ ] SSL certificates ready
- [ ] Domain names configured
- [ ] Backup strategy in place

## 🗄️ Database Deployment (Supabase)

### 1. Create Production Project
1. Create a new Supabase project for production
2. Choose appropriate region for your users
3. Use a strong database password
4. Note down the project URL and API keys

### 2. Deploy Schema
1. Go to SQL Editor in Supabase Dashboard
2. Run the complete schema from `backend/comprehensive_supabase_schema.sql`
3. Verify all tables and policies are created
4. Test with sample data

### 3. Configure Authentication
1. Set production site URL
2. Configure redirect URLs
3. Set up email templates
4. Configure any OAuth providers

### 4. Set up Storage (if using)
1. Create `pet-images` bucket
2. Configure public access policies
3. Set up CDN if needed

## 🔧 Backend Deployment (Ballerina)

### Option 1: Docker Deployment

1. **Create Dockerfile**:
```dockerfile
FROM ballerina/ballerina:2201.8.0

WORKDIR /app
COPY . .

RUN bal build

EXPOSE 8080

CMD ["bal", "run", "target/bin/backend.jar"]
```

2. **Build and Deploy**:
```bash
# Build Docker image
docker build -t pet-adoption-backend .

# Run container
docker run -d \
  --name pet-adoption-backend \
  -p 8080:8080 \
  -e SUPABASE_URL=your-production-url \
  -e SUPABASE_ANON_KEY=your-production-key \
  pet-adoption-backend
```

### Option 2: Direct JAR Deployment

1. **Build the project**:
```bash
cd backend
bal build
```

2. **Deploy JAR file**:
```bash
# Copy JAR to server
scp target/bin/backend.jar user@server:/opt/pet-adoption/

# Run on server
java -jar /opt/pet-adoption/backend.jar
```

### Option 3: Cloud Platform Deployment

#### Heroku
1. Create `Procfile`:
```
web: bal run target/bin/backend.jar --port=$PORT
```

2. Deploy:
```bash
heroku create pet-adoption-api
heroku config:set SUPABASE_URL=your-url
heroku config:set SUPABASE_ANON_KEY=your-key
git push heroku main
```

#### AWS Lambda (with Ballerina AWS Lambda extension)
1. Add AWS Lambda dependency to `Ballerina.toml`
2. Configure AWS credentials
3. Deploy using Ballerina AWS tools

### Environment Variables for Production

Create production environment configuration:

```bash
# Production Backend Environment
SUPABASE_URL=https://your-prod-project.supabase.co
SUPABASE_ANON_KEY=your-production-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PORT=8080
ENVIRONMENT=production
LOG_LEVEL=INFO
CORS_ORIGINS=https://your-domain.com,https://www.your-domain.com
```

## 🌐 Frontend Deployment (React)

### Option 1: Static Hosting (Recommended)

#### Netlify
1. **Build the project**:
```bash
cd Pet-adoption-frontend/Pet-adoption-frontend
npm run build
```

2. **Deploy to Netlify**:
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

3. **Configure environment variables** in Netlify dashboard:
```
VITE_API_BASE_URL=https://your-api-domain.com/api
VITE_SUPABASE_URL=https://your-prod-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
```

#### Vercel
1. **Install Vercel CLI**:
```bash
npm install -g vercel
```

2. **Deploy**:
```bash
cd Pet-adoption-frontend/Pet-adoption-frontend
vercel --prod
```

3. **Configure environment variables** in Vercel dashboard

#### AWS S3 + CloudFront
1. **Build and upload**:
```bash
npm run build
aws s3 sync dist/ s3://your-bucket-name --delete
```

2. **Configure CloudFront distribution**
3. **Set up custom domain and SSL**

### Option 2: Server Deployment

#### Nginx
1. **Build the project**:
```bash
npm run build
```

2. **Configure Nginx**:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /var/www/pet-adoption;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

3. **Deploy files**:
```bash
sudo cp -r dist/* /var/www/pet-adoption/
sudo systemctl reload nginx
```

## 🔒 Security Configuration

### 1. HTTPS Setup
- Use Let's Encrypt for free SSL certificates
- Configure HTTPS redirects
- Update CORS origins to use HTTPS

### 2. Environment Security
- Use environment variables for all secrets
- Never commit sensitive data to version control
- Use secret management services in production

### 3. Database Security
- Enable RLS policies
- Use strong passwords
- Regular security updates
- Monitor access logs

### 4. API Security
- Rate limiting
- Input validation
- CORS configuration
- Security headers

## 📊 Monitoring and Logging

### 1. Application Monitoring
- Set up health check endpoints
- Monitor API response times
- Track error rates
- Set up alerts

### 2. Database Monitoring
- Monitor query performance
- Track connection counts
- Set up backup monitoring
- Monitor storage usage

### 3. Logging
- Centralized logging (ELK stack, CloudWatch)
- Log rotation
- Error tracking (Sentry)
- Performance monitoring

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Pet Adoption System

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Ballerina
        uses: ballerina-platform/setup-ballerina@v1.1.0
        with:
          version: 2201.8.0
          
      - name: Build Backend
        run: |
          cd backend
          bal build
          
      - name: Deploy to Production
        run: |
          # Add your deployment commands here
          
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install and Build
        run: |
          cd Pet-adoption-frontend/Pet-adoption-frontend
          npm ci
          npm run build
          
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v1.2
        with:
          publish-dir: './Pet-adoption-frontend/Pet-adoption-frontend/dist'
          production-branch: main
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

## 🔧 Production Configuration

### Backend Production Settings

Update `backend/main.bal` for production:

```ballerina
// Use environment variables
final string PROJECT_URL = os:getEnv("SUPABASE_URL");
final string ANON_KEY = os:getEnv("SUPABASE_ANON_KEY");

// Production CORS settings
final http:CorsConfig corsConfig = {
    allowOrigins: [os:getEnv("FRONTEND_URL")],
    allowCredentials: true,
    allowHeaders: ["*"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"]
};
```

### Frontend Production Settings

Create `Pet-adoption-frontend/Pet-adoption-frontend/.env.production`:

```env
VITE_API_BASE_URL=https://api.your-domain.com/api
VITE_SUPABASE_URL=https://your-prod-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
```

## 🧪 Production Testing

### 1. Smoke Tests
- Health check endpoints
- User registration/login
- Pet browsing
- Application submission

### 2. Load Testing
```bash
# Using Apache Bench
ab -n 1000 -c 10 https://api.your-domain.com/api/health

# Using Artillery
artillery quick --count 10 --num 100 https://api.your-domain.com/api/pets
```

### 3. Security Testing
- SSL certificate validation
- CORS policy testing
- Authentication flow testing
- Input validation testing

## 📋 Post-Deployment Checklist

- [ ] All services are running
- [ ] Health checks are passing
- [ ] SSL certificates are valid
- [ ] Database connections are working
- [ ] Authentication is functioning
- [ ] File uploads are working (if applicable)
- [ ] Email notifications are working
- [ ] Monitoring is set up
- [ ] Backups are configured
- [ ] DNS is properly configured
- [ ] CDN is working (if applicable)

## 🆘 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check CORS configuration in backend
   - Verify frontend URL in allowed origins

2. **Database Connection Issues**
   - Verify Supabase URL and keys
   - Check network connectivity
   - Verify RLS policies

3. **Build Failures**
   - Check Node.js/Ballerina versions
   - Verify all dependencies are installed
   - Check environment variables

4. **SSL Issues**
   - Verify certificate installation
   - Check certificate expiration
   - Verify domain configuration

### Rollback Strategy

1. **Database Rollback**
   - Keep database migrations versioned
   - Test rollback procedures
   - Have backup restoration process

2. **Application Rollback**
   - Keep