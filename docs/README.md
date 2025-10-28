# 🍽️ Plateful - Children's Healthy Eating App

A comprehensive mobile application fostering healthy eating habits in children through education, engagement, and tracking.

## 📋 Project Overview

**Platform:** iOS & Android (React Native)  
**Backend:** Node.js + Express  
**Database:** MongoDB  
**ML Service:** Python + Flask  

### Key Features

- ✅ **Meal Logging** - Parents log meals by food group and specific items
- ✅ **Automatic Video Triggering** - Educational videos auto-launch based on logged foods
- ✅ **Interactive Quizzes** - Age-appropriate quizzes with instant rewards
- ✅ **Progress Tracking** - Sticker charts and badges for children
- ✅ **Nutrition Analytics** - Detailed reports for parents
- ✅ **ML Recommendations** - AI-powered meal suggestions
- 🔄 **Smart Plate Integration** (Optional) - IoT hardware for real-time tracking

---

## 🏗️ Architecture

```
┌─────────────────┐
│  React Native   │
│   Mobile App    │
│  (iOS/Android)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Node.js API   │
│    Express.js   │
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌──────────┐
│MongoDB │ │ Python   │
│ Atlas  │ │ ML API   │
└────────┘ └──────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.9+
- **MongoDB Atlas** account (or local MongoDB)
- **React Native CLI** for mobile development

### 1. Clone & Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd plateful-app

# Install backend dependencies
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and other configs

# Install ML service dependencies
cd ../ml-service
pip install -r requirements.txt
cp .env.example .env

# Mobile app setup
cd ../mobile-app
npm install
```

### 2. Configure Environment Variables

**Backend (.env)**
```bash
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/plateful
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
ML_SERVICE_URL=http://localhost:5000
ENABLE_ML_RECOMMENDATIONS=true
```

**ML Service (.env)**
```bash
ML_API_PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/plateful
```

### 3. Seed Initial Data

```bash
cd backend
npm run seed
```

This will populate:
- Sample food database (200+ items)
- Educational videos metadata (50+ videos)
- Quizzes (50+ quizzes)
- Macro targets by age
- Sample badges

### 4. Start Services

**Terminal 1 - Backend API**
```bash
cd backend
npm run dev
# Server runs on http://localhost:3000
```

**Terminal 2 - ML Service**
```bash
cd ml-service
python app.py
# Service runs on http://localhost:5000
```

**Terminal 3 - Mobile App**
```bash
cd mobile-app
# For iOS
npx react-native run-ios

# For Android
npx react-native run-android
```

---

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "parent@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "parent@example.com",
  "password": "password123"
}
```

### Children Endpoints

#### Create Child Profile
```http
POST /api/children
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Emma",
  "age": "4",
  "gender": "female",
  "baselineExperience": {
    "protein": [
      {"foodItem": "chicken", "experience": "loves"},
      {"foodItem": "beef", "experience": "hesitant"}
    ]
  }
}
```

### Meal Logging Endpoints

#### Log Meal (Auto-triggers Videos!)
```http
POST /api/meals
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "child_id",
  "mealType": "lunch",
  "foodsServed": [
    {
      "foodId": "food_id",
      "foodGroup": "protein",
      "portionSize": 100,
      "portionUnit": "g"
    }
  ]
}
```

#### Get Triggered Videos
```http
GET /api/meals/triggered-videos/:mealId
Authorization: Bearer <token>
```

### Video & Quiz Endpoints

#### Record Video Watch
```http
POST /api/videos/watched
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "child_id",
  "videoId": "video_id",
  "mealId": "meal_id",
  "duration": 180,
  "completionPercentage": 100
}
```

#### Submit Quiz
```http
POST /api/quizzes/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "child_id",
  "quizId": "quiz_id",
  "videoId": "video_id",
  "answers": [
    {
      "questionId": "q1",
      "selectedAnswer": "option_a"
    }
  ],
  "startedAt": "2025-10-28T10:00:00Z"
}
```

### Reports Endpoints

#### Get Child Report
```http
GET /api/reports/child/:childId?startDate=2025-10-01&endDate=2025-10-28
Authorization: Bearer <token>
```

#### Get Consumption Report
```http
GET /api/reports/consumption/:childId
Authorization: Bearer <token>
```

### ML Service Endpoints

#### Generate Recommendations
```http
POST /ml/recommendations/generate
Content-Type: application/json

{
  "child_id": "child_id",
  "current_macros": {...},
  "recent_meals": [...]
}
```

---

## 🗄️ Database Schema

### Collections

1. **users** - Parent accounts
2. **children** - Child profiles with baseline data
3. **foods** - Food database with nutrition info
4. **videos** - Educational content
5. **quizzes** - Quiz questions and answers
6. **meals** - Meal logging records
7. **watch_history** - Video viewing tracking
8. **quiz_results** - Quiz performance
9. **macro_targets** - Age-based nutrition targets
10. **recommendations** - ML-generated suggestions

See `backend/models/` for detailed schemas.

---

## 📱 Mobile App Structure

```
/mobile-app
  /src
    /screens
      /Auth
        - LoginScreen.js
        - SignupScreen.js
        - OnboardingScreen.js
      /Parent
        - DashboardScreen.js
        - MealLoggerScreen.js
        - ReportsScreen.js
      /Child
        - ChildDashboardScreen.js
        - VideoPlayerScreen.js
        - QuizGameScreen.js
    /components
      /Meal
        - FoodGroupSelector.js
        - FoodItemPicker.js
      /Video
        - VideoPlayer.js
      /Quiz
        - QuizQuestion.js
        - RewardAnimation.js
    /navigation
      - AppNavigator.js
    /services
      - api.js
      - auth.js
    /store
      - authSlice.js
      - mealSlice.js
```

---

## 🔄 Core Workflow

### The Automatic Flow (Critical Feature!)

```
1. Parent logs meal
   ↓
2. Videos automatically triggered based on foods
   ↓
3. Child watches videos
   ↓
4. Quiz automatically launches after videos
   ↓
5. Quiz scored and rewards given
   ↓
6. Progress chart updated
   ↓
7. Return to dashboard
```

**Important:** Each step automatically triggers the next with NO manual navigation!

---

## 🧪 Testing

```bash
# Run backend tests
cd backend
npm test

# Run ML service tests
cd ml-service
python -m pytest

# Run mobile app tests
cd mobile-app
npm test
```

---

## 📦 Data Requirements

### Minimum Data to Populate

- **Foods:** 200+ items with icons and nutrition data
- **Videos:** 50+ educational videos (2-5 min each)
- **Quizzes:** 50+ quizzes (5-10 questions each)
- **Badges:** 30+ badge designs

### Data Sources

- Food database: USDA FoodData Central
- Videos: Create or license educational content
- Icons: Use icon libraries or custom designs

---

## 🔐 Security Features

- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ Rate limiting
- ✅ CORS protection
- ✅ Input validation
- ✅ COPPA compliance ready

---

## 🚢 Deployment

### Backend (Node.js)

**Recommended: Railway, Render, or AWS Elastic Beanstalk**

```bash
# Build
npm run build

# Deploy
# Follow platform-specific instructions
```

### ML Service (Python)

**Recommended: Railway, Render, or AWS Lambda**

```bash
# Requirements already in requirements.txt
# Deploy using platform's Python support
```

### Mobile App

**iOS:**
```bash
cd mobile-app/ios
pod install
# Open in Xcode and build for App Store
```

**Android:**
```bash
cd mobile-app/android
./gradlew assembleRelease
# Submit to Google Play Store
```

---

## 📊 Development Roadmap

### ✅ Phase 1: Foundation (Completed)
- Backend API with all endpoints
- MongoDB schemas
- Authentication system
- Core API functionality

### 🔄 Phase 2: Mobile App (Next)
- React Native setup
- Authentication screens
- Onboarding flow
- Meal logging UI
- Video player
- Quiz interface

### 🔄 Phase 3: Enhancement
- ML recommendations
- Advanced analytics
- Push notifications
- Offline mode

### 🔄 Phase 4: Optional Features
- Smart plate hardware integration
- Multi-language support
- Social features

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📝 License

This project is licensed under the MIT License.

---

## 📞 Support

For issues and questions:
- 📧 Email: support@platefulapp.com
- 🐛 Issues: [GitHub Issues](your-repo/issues)
- 📖 Docs: [Full Documentation](your-docs-url)

---

## 🙏 Acknowledgments

- MongoDB University for database design guidance
- React Native community
- Node.js ecosystem
- All contributors and testers

---

**Built with ❤️ for healthier, happier children**

