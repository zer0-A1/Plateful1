# 🚀 Plateful Deployment Guide

Complete guide for deploying Plateful app to production.

---

## 📋 Pre-Deployment Checklist

### Backend
- [ ] All environment variables configured
- [ ] MongoDB Atlas cluster created and secured
- [ ] JWT secret generated (use strong random string)
- [ ] API rate limiting configured
- [ ] CORS settings reviewed
- [ ] Error logging set up
- [ ] Database indexes created

### ML Service
- [ ] Python dependencies tested
- [ ] MongoDB connection verified
- [ ] Model files prepared
- [ ] API endpoints tested

### Mobile App
- [ ] API base URL updated for production
- [ ] App icons and splash screens created
- [ ] Push notification certificates configured
- [ ] App signing keys generated
- [ ] Privacy policy and terms ready

### Data
- [ ] Food database populated (200+ items)
- [ ] Video content uploaded to CDN
- [ ] Quizzes created and tested
- [ ] Macro targets configured
- [ ] Badge assets prepared

---

## ☁️ MongoDB Atlas Setup

### 1. Create Cluster

```bash
# Log into MongoDB Atlas
# Create new cluster (M0 free tier for development, M10+ for production)
```

### 2. Configure Network Access

```bash
# Add IP addresses or use 0.0.0.0/0 for any IP (less secure)
# Recommended: Specific IPs for your servers
```

### 3. Create Database User

```bash
# Create user with readWrite permissions
Username: plateful_app
Password: [generate strong password]
```

### 4. Get Connection String

```
mongodb+srv://plateful_app:<password>@cluster0.xxxxx.mongodb.net/plateful?retryWrites=true&w=majority
```

### 5. Create Indexes

```javascript
// Run this in MongoDB Shell
use plateful

// Users
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ role: 1 })

// Children
db.children.createIndex({ parentId: 1 })
db.children.createIndex({ ageInMonths: 1 })

// Foods
db.foods.createIndex({ foodGroup: 1 })
db.foods.createIndex({ name: "text" })

// Videos
db.videos.createIndex({ "foodTags.protein": 1 })
db.videos.createIndex({ "foodTags.vegetables": 1 })
db.videos.createIndex({ isActive: 1 })

// Meals
db.meals.createIndex({ childId: 1, mealDate: -1 })
db.meals.createIndex({ status: 1 })

// Watch History
db.watchhistories.createIndex({ childId: 1, videoId: 1 })

// Quiz Results
db.quizresults.createIndex({ childId: 1, createdAt: -1 })
```

---

## 🖥️ Backend Deployment (Railway)

### 1. Install Railway CLI

```bash
npm install -g @railway/cli
railway login
```

### 2. Initialize Project

```bash
cd backend
railway init
```

### 3. Set Environment Variables

```bash
railway variables set NODE_ENV=production
railway variables set PORT=3000
railway variables set MONGODB_URI="mongodb+srv://..."
railway variables set JWT_SECRET="your_super_secret_key"
railway variables set JWT_EXPIRE=7d
railway variables set ML_SERVICE_URL="https://your-ml-service.railway.app"
railway variables set ENABLE_ML_RECOMMENDATIONS=true
```

### 4. Deploy

```bash
railway up
```

### 5. Get Deployment URL

```bash
railway domain
# Example: https://plateful-backend.up.railway.app
```

---

## 🐍 ML Service Deployment (Railway)

### 1. Create New Project

```bash
cd ml-service
railway init
```

### 2. Create Procfile

```bash
# Create file: Procfile
web: python app.py
```

### 3. Set Environment Variables

```bash
railway variables set ML_API_PORT=5000
railway variables set MONGODB_URI="mongodb+srv://..."
```

### 4. Deploy

```bash
railway up
```

---

## 📱 Mobile App Deployment

### iOS App Store

#### 1. Prepare App

```bash
cd mobile-app/ios
pod install
```

#### 2. Update Configuration

```javascript
// src/config.ts
export const API_URL = 'https://plateful-backend.up.railway.app/api';
export const ML_SERVICE_URL = 'https://plateful-ml.up.railway.app';
```

#### 3. Build

```bash
# Open in Xcode
open ios/PlatefulApp.xcworkspace

# Archive for distribution
# Product > Archive
```

#### 4. Submit to App Store

- Open Xcode Organizer
- Select your archive
- Click "Distribute App"
- Follow App Store Connect submission wizard

### Android Play Store

#### 1. Generate Signing Key

```bash
cd android/app
keytool -genkeypair -v -storetype PKCS12 -keystore plateful-release-key.keystore -alias plateful-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

#### 2. Configure Gradle

```gradle
// android/app/build.gradle
signingConfigs {
    release {
        storeFile file('plateful-release-key.keystore')
        storePassword 'YOUR_STORE_PASSWORD'
        keyAlias 'plateful-key-alias'
        keyPassword 'YOUR_KEY_PASSWORD'
    }
}

buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled true
        proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
    }
}
```

#### 3. Build APK/AAB

```bash
cd android
./gradlew bundleRelease
# Output: android/app/build/outputs/bundle/release/app-release.aab
```

#### 4. Upload to Play Console

- Go to Google Play Console
- Create new app
- Upload AAB file
- Fill in store listing details
- Submit for review

---

## 🌐 CDN Setup (AWS S3 + CloudFront)

### 1. Create S3 Bucket

```bash
aws s3 mb s3://plateful-media
```

### 2. Configure Bucket Policy

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::plateful-media/*"
    }
  ]
}
```

### 3. Upload Content

```bash
# Upload videos
aws s3 cp videos/ s3://plateful-media/videos/ --recursive

# Upload images
aws s3 cp images/ s3://plateful-media/images/ --recursive
```

### 4. Create CloudFront Distribution

```bash
# Use AWS Console or CLI
# Point to S3 bucket
# Enable HTTPS
```

### 5. Update Database

```javascript
// Update video URLs in MongoDB
db.videos.updateMany(
  {},
  {
    $set: {
      videoUrl: { 
        $concat: [
          "https://your-cdn-domain.cloudfront.net/videos/",
          "$videoUrl"
        ]
      }
    }
  }
)
```

---

## 🔒 Security Configuration

### 1. Generate JWT Secret

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. Configure CORS

```javascript
// backend/server.js
const corsOptions = {
  origin: [
    'https://plateful.app',
    'plateful://' // React Native deep linking
  ],
  credentials: true
};

app.use(cors(corsOptions));
```

### 3. Set Up Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later'
});

app.use('/api/', limiter);
```

### 4. Enable HTTPS

```bash
# Railway and most platforms handle this automatically
# Verify all API calls use HTTPS
```

---

## 📊 Monitoring & Logging

### 1. Set Up Error Tracking (Sentry)

```bash
npm install @sentry/node
```

```javascript
// backend/server.js
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

app.use(Sentry.Handlers.errorHandler());
```

### 2. Application Monitoring

```bash
# Railway provides built-in monitoring
# Access at: railway.app/project/your-project/metrics
```

### 3. Database Monitoring

```bash
# MongoDB Atlas provides monitoring
# Access at: cloud.mongodb.com/metrics
```

---

## 🧪 Production Testing

### 1. API Health Check

```bash
curl https://your-api.railway.app/health
```

### 2. Test Authentication

```bash
curl -X POST https://your-api.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

### 3. Load Testing

```bash
# Use tools like Apache Bench or k6
ab -n 1000 -c 10 https://your-api.railway.app/health
```

---

## 🔄 Continuous Deployment

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Railway
        run: |
          npm install -g @railway/cli
          railway link ${{ secrets.RAILWAY_PROJECT_ID }}
          railway up

  deploy-ml-service:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy ML Service
        run: |
          # Deploy ML service
```

---

## 📱 App Store Metadata

### App Name
Plateful - Healthy Kids Eating

### Description
Foster healthy eating habits in your children through education, engagement, and fun! Plateful helps parents:

- Log meals easily by food group
- Trigger educational videos automatically
- Engage children with interactive quizzes
- Track nutrition progress with detailed reports
- Get AI-powered meal recommendations

Perfect for parents of children ages 2-6.

### Keywords
healthy eating, kids nutrition, children meals, food education, parenting

### Category
Health & Fitness / Parenting

### Age Rating
4+ (Safe for all ages)

---

## 🚨 Post-Deployment Checklist

- [ ] Backend health check passes
- [ ] ML service responds correctly
- [ ] Database connections stable
- [ ] CDN content accessible
- [ ] Mobile app connects to production API
- [ ] Authentication flow works
- [ ] Meal logging triggers videos
- [ ] Videos play correctly
- [ ] Quizzes submit successfully
- [ ] Reports generate properly
- [ ] Error tracking active
- [ ] Monitoring dashboards configured
- [ ] Backup strategy implemented
- [ ] SSL certificates valid

---

## 📞 Support & Maintenance

### Monitoring

```bash
# Check Railway logs
railway logs

# Check MongoDB metrics
# Access MongoDB Atlas dashboard
```

### Backups

```bash
# MongoDB Atlas automated backups enabled by default
# Verify backup schedule in Atlas dashboard
```

### Updates

```bash
# Backend updates
cd backend
git pull
railway up

# ML service updates
cd ml-service
git pull
railway up

# Mobile app updates
# Create new build and submit to app stores
```

---

## 🎉 Launch Day Checklist

**48 Hours Before:**
- [ ] Final production testing complete
- [ ] All environment variables verified
- [ ] Database fully seeded
- [ ] CDN content uploaded
- [ ] App store submissions approved

**24 Hours Before:**
- [ ] Monitor error rates
- [ ] Check API response times
- [ ] Verify video playback
- [ ] Test payment processing (if applicable)

**Launch Day:**
- [ ] Monitor server metrics
- [ ] Watch error logs
- [ ] Track user signups
- [ ] Respond to support tickets
- [ ] Celebrate! 🎉

---

**Congratulations on deploying Plateful!** 🍽️
