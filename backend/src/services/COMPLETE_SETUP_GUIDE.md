# 🚀 PLATEFUL - COMPLETE SETUP GUIDE

**Your complete AI-powered nutrition platform setup guide**

Last Updated: October 29, 2025

---

## 📋 PREREQUISITES

Before you begin, ensure you have:

- ✅ **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- ✅ **MongoDB** (v5 or higher) - [Download](https://www.mongodb.com/try/download/community)
- ✅ **Python** (v3.8 or higher) - [Download](https://www.python.org/downloads/)
- ✅ **Git** - [Download](https://git-scm.com/)
- ✅ **Xcode** (for iOS development) - Mac only
- ✅ **Android Studio** (for Android development)

---

## 📦 STEP 1: EXTRACT PROJECT

Extract the project archive:

```bash
tar -xzf plateful-complete-final.tar.gz
cd plateful-app
```

Your directory structure:
```
plateful-app/
├── backend/          # Node.js API server
├── mobile/           # React Native app
└── ml-service/       # Python ML service
```

---

## 🗄️ STEP 2: SETUP MONGODB

### Option A: Local MongoDB

1. **Start MongoDB**:
   ```bash
   # macOS
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   
   # Windows
   net start MongoDB
   ```

2. **Verify MongoDB is running**:
   ```bash
   mongo --eval "db.adminCommand('ping')"
   ```

### Option B: MongoDB Atlas (Cloud)

1. Create free account at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string
4. Use in `.env` file

---

## 🔧 STEP 3: BACKEND SETUP

### 1. Navigate to backend:
```bash
cd backend
```

### 2. Install dependencies:
```bash
npm install
```

This installs:
- express (API framework)
- mongoose (MongoDB ODM)
- jsonwebtoken (authentication)
- nodemailer (emails)
- firebase-admin (push notifications)
- And 20+ other packages

### 3. Create environment file:
```bash
cp .env.example .env
```

### 4. Configure `.env`:
```env
# === REQUIRED ===
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/plateful
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRE=30d

# === ML SERVICE ===
ML_SERVICE_URL=http://localhost:5000

# === OPTIONAL: EMAIL SERVICE ===
# Get from Gmail: https://myaccount.google.com/apppasswords
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FRONTEND_URL=http://localhost:3000

# === OPTIONAL: PUSH NOTIFICATIONS ===
# Get from Firebase Console
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-client-email@project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Key-Here\n-----END PRIVATE KEY-----\n"

# === RATE LIMITING ===
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 5. Seed the database:
```bash
npm run seed
```

This will:
- Connect to MongoDB
- Clear existing data
- Import 200+ foods
- Import 50+ videos
- Import 50+ quizzes
- Setup 35+ badges
- Link everything together
- Takes ~5 seconds

Expected output:
```
🌱 PLATEFUL DATABASE SEEDING
📡 Connecting to MongoDB...
✅ Connected to MongoDB

🍎 SEEDING FOOD ITEMS
✅ Successfully seeded 205 food items

🎥 SEEDING EDUCATIONAL VIDEOS
✅ Successfully seeded 54 videos

🎮 SEEDING QUIZZES
✅ Successfully seeded 54 quizzes

🏆 SETTING UP BADGES & REWARDS
✅ Badge and reward system configured!

✅ SEEDING COMPLETE!
⏱️  Total time: 4.23s
```

### 6. Start the backend:
```bash
# Production mode
npm start

# Development mode (with auto-reload)
npm run dev
```

Server will start on `http://localhost:3000`

### 7. Verify backend is running:
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Plateful API is running",
  "timestamp": "2025-10-29T12:00:00.000Z"
}
```

---

## 🤖 STEP 4: ML SERVICE SETUP

### 1. Navigate to ml-service:
```bash
cd ../ml-service
```

### 2. Create virtual environment:
```bash
python -m venv venv

# Activate it
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate
```

### 3. Install dependencies:
```bash
pip install -r requirements.txt
```

This installs:
- flask (web framework)
- numpy & pandas (data processing)
- scikit-learn (ML algorithms)
- And other ML packages

### 4. Create environment file:
```bash
cp .env.example .env
```

### 5. Configure `.env`:
```env
FLASK_ENV=development
PORT=5000
```

### 6. Start ML service:
```bash
python app.py
```

Service will start on `http://localhost:5000`

### 7. Verify ML service is running:
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "healthy",
  "version": "1.0.0"
}
```

---

## 📱 STEP 5: MOBILE APP SETUP

### 1. Navigate to mobile:
```bash
cd ../mobile
```

### 2. Install dependencies:
```bash
npm install

# Install iOS pods (Mac only)
cd ios && pod install && cd ..
```

### 3. Create environment file:
```bash
cp .env.example .env
```

### 4. Configure `.env`:
```env
API_BASE_URL=http://localhost:3000/api
ML_SERVICE_URL=http://localhost:5000
```

### 5. Start Metro bundler:
```bash
npm start
```

### 6. Run on iOS (Mac only):
```bash
# In a new terminal
npm run ios
```

### 7. Run on Android:
```bash
# In a new terminal
npm run android
```

---

## ✅ STEP 6: VERIFY EVERYTHING WORKS

### 1. Backend Health Check:
```bash
curl http://localhost:3000/health
```

### 2. ML Service Health Check:
```bash
curl http://localhost:5000/health
```

### 3. Check Database:
```bash
# Open MongoDB shell
mongo plateful

# Check collections
show collections

# Count documents
db.foods.countDocuments()    # Should be 200+
db.videos.countDocuments()   # Should be 50+
db.quizzes.countDocuments()  # Should be 50+

# Exit
exit
```

### 4. Test API Endpoints:

**Register a user:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

**Get foods:**
```bash
curl http://localhost:3000/api/foods
```

**Get videos:**
```bash
curl http://localhost:3000/api/videos
```

### 5. Mobile App Testing:
1. Open app on simulator/emulator
2. Register a new account
3. Create a child profile
4. Log a meal
5. Watch a video
6. Complete a quiz
7. Check rewards

---

## 🎯 STEP 7: OPTIONAL CONFIGURATIONS

### Email Service Setup (Optional)

1. **Get Gmail App Password**:
   - Go to https://myaccount.google.com/apppasswords
   - Generate new app password
   - Copy the password

2. **Update `.env`**:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-char-app-password
   ```

3. **Test email**:
   ```bash
   curl -X POST http://localhost:3000/api/notifications/test \
     -H "Authorization: Bearer <your-token>" \
     -H "Content-Type: application/json" \
     -d '{"title": "Test", "body": "Testing emails"}'
   ```

### Push Notifications Setup (Optional)

1. **Create Firebase Project**:
   - Go to https://console.firebase.google.com
   - Create new project
   - Add iOS/Android apps
   - Download config files

2. **Get Service Account Key**:
   - Project Settings → Service Accounts
   - Generate new private key
   - Download JSON file

3. **Update `.env`**:
   ```env
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```

4. **Update mobile app**:
   - Add `google-services.json` (Android) to `mobile/android/app/`
   - Add `GoogleService-Info.plist` (iOS) to `mobile/ios/`

---

## 🐛 TROUBLESHOOTING

### Backend won't start

**Problem**: Port 3000 already in use  
**Solution**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use a different port
PORT=3001 npm start
```

**Problem**: MongoDB connection error  
**Solution**:
```bash
# Check if MongoDB is running
mongo --eval "db.adminCommand('ping')"

# Start MongoDB if not running
brew services start mongodb-community  # macOS
sudo systemctl start mongod            # Linux
```

### ML Service won't start

**Problem**: Python dependencies error  
**Solution**:
```bash
# Recreate virtual environment
rm -rf venv
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Problem**: Port 5000 already in use  
**Solution**:
```bash
# Use different port
PORT=5001 python app.py

# Update backend .env
ML_SERVICE_URL=http://localhost:5001
```

### Mobile App Issues

**Problem**: Metro bundler error  
**Solution**:
```bash
# Clear cache
rm -rf node_modules
npm install
npm start -- --reset-cache
```

**Problem**: iOS build fails  
**Solution**:
```bash
cd ios
pod deintegrate
pod install
cd ..
npm run ios
```

**Problem**: Android build fails  
**Solution**:
```bash
cd android
./gradlew clean
cd ..
npm run android
```

### Database Issues

**Problem**: Seed fails  
**Solution**:
```bash
# Clear database manually
mongo plateful --eval "db.dropDatabase()"

# Run seed again
npm run seed
```

**Problem**: No data showing  
**Solution**:
```bash
# Verify collections
mongo plateful --eval "db.getCollectionNames()"

# Check document counts
mongo plateful --eval "db.foods.countDocuments()"
```

---

## 🚀 PRODUCTION DEPLOYMENT

### Environment Variables

Update `.env` for production:
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/plateful
JWT_SECRET=super-strong-secret-min-32-chars
```

### Security Checklist

- [ ] Change all default passwords
- [ ] Use strong JWT secret (32+ characters)
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable MongoDB authentication
- [ ] Use environment variables for secrets
- [ ] Regular security updates

### Performance Optimization

- [ ] Enable MongoDB indexes
- [ ] Configure caching (Redis)
- [ ] Use CDN for static assets
- [ ] Compress responses (gzip)
- [ ] Monitor with logging service
- [ ] Set up error tracking (Sentry)

---

## 📊 MONITORING

### Health Checks

Set up monitoring for:
- Backend health: `GET /health`
- ML service health: `GET http://ml-service:5000/health`
- Database connectivity
- API response times

### Logs

Check logs:
```bash
# Backend logs
tail -f backend/logs/combined.log

# ML service logs
tail -f ml-service/logs/app.log

# MongoDB logs
tail -f /var/log/mongodb/mongod.log
```

---

## 🎉 YOU'RE ALL SET!

Your Plateful platform is now running:

- ✅ **Backend API**: http://localhost:3000
- ✅ **ML Service**: http://localhost:5000
- ✅ **Mobile App**: Running on simulator/emulator
- ✅ **Database**: Seeded with 300+ items

### Next Steps:

1. **Create test account** in mobile app
2. **Add child profile** with real age/preferences
3. **Log some meals** to test auto-triggering
4. **Watch videos** and complete quizzes
5. **Check analytics** dashboard
6. **View reports** and insights

### Useful Commands:

```bash
# Reseed database
cd backend && npm run seed

# Restart all services
cd backend && npm start
cd ml-service && python app.py
cd mobile && npm start

# View logs
cd backend && tail -f logs/combined.log

# Run tests
cd backend && npm test
cd ml-service && python -m pytest
```

---

## 📚 DOCUMENTATION

- **API Documentation**: `API_DOCUMENTATION.md`
- **Quick Reference**: `QUICK_REFERENCE.txt`
- **Services Guide**: `SERVICES_AND_SEEDING_DELIVERY.md`
- **ML Service**: `ML_SERVICE_COMPLETE_DELIVERY.md`
- **Project Summary**: `COMPLETE_PROJECT_SUMMARY.md`

---

## 💡 TIPS

1. **Always seed database** before first use
2. **ML service is optional** - backend has fallbacks
3. **Email/Push are optional** - app works without them
4. **Use development mode** for testing
5. **Check health endpoints** if issues arise
6. **MongoDB must be running** before starting backend
7. **Keep services updated** with `npm update`

---

## 🆘 GETTING HELP

If you encounter issues:

1. **Check logs** for error messages
2. **Verify all services** are running
3. **Test health endpoints** for each service
4. **Review environment** variables
5. **Check documentation** files
6. **Ensure MongoDB** is accessible

Common issues are usually:
- Ports already in use
- MongoDB not running
- Missing environment variables
- Dependencies not installed

---

**Setup Guide Version**: 1.0.0  
**Last Updated**: October 29, 2025  
**Status**: Production Ready ✅

**Happy building! 🎊**
