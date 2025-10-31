# PLATEFUL APP - COMPLETE IMPLEMENTATION GUIDE

## 📁 Project Structure Overview

```
plateful-app/
├── backend/              ✅ Backend API (Node.js + Express + MongoDB)
│   ├── models/          ✅ MongoDB schemas (Users, Children, Meals, Videos, Quizzes, etc.)
│   ├── routes/          ✅ API routes
│   ├── src/
│   │   ├── controllers/ ✅ Business logic (Auth, Meals, Videos, Quizzes)
│   │   └── services/    🔨 To be completed
│   ├── config/          ✅ Database configuration
│   ├── middleware/      ✅ Authentication and error handling
│   └── scripts/         ✅ Data seeding scripts
├── mobile/              🚧 React Native App (In Progress)
│   ├── src/
│   │   ├── screens/     🔨 To be completed
│   │   ├── components/  🔨 To be completed
│   │   ├── navigation/  🔨 To be completed
│   │   ├── store/       ✅ Redux store with auth slice
│   │   └── services/    ✅ API service
│   └── App.js           ✅ Main app entry point
├── ml-service/          🔨 Python ML Service (To be created)
│   ├── models/          🔨 ML models
│   ├── services/        🔨 Recommendation engine
│   └── api/             🔨 Flask/FastAPI endpoints
└── docs/                ✅ Project documentation

Legend:
✅ Completed
🚧 In Progress
🔨 To be completed
```

---

## 🎯 IMPLEMENTATION STATUS

### PHASE 1: Backend Foundation ✅ COMPLETED

#### ✅ What's Been Implemented:

1. **Server Setup**
   - Express.js server with security middleware (Helmet, CORS)
   - MongoDB connection via Mongoose
   - Rate limiting
   - Error handling middleware
   - JWT authentication

2. **Database Models** (All 10 collections)
   - ✅ User.js - Parent accounts
   - ✅ Child.js - Child profiles with baseline data
   - ✅ Food.js - Food database with nutrition info
   - ✅ Video.js - Educational videos
   - ✅ Quiz.js - Quiz questions
   - ✅ Meal.js - Meal logging
   - ✅ WatchHistory.js - Video tracking
   - ✅ QuizResult.js - Quiz scores
   - ✅ Recommendation.js - ML recommendations
   - ✅ MacroTarget.js - Age-based nutrition targets

3. **Controllers** (Complete business logic)
   - ✅ authController.js - Registration, login, password management
   - ✅ mealController.js - Meal logging with AUTOMATIC VIDEO TRIGGERING
   - ✅ videoController.js - Video management and watch history
   - ✅ quizController.js - Quiz submission with automatic scoring

4. **API Routes** (All endpoints defined)
   - ✅ /api/auth - Authentication
   - ✅ /api/users - User management
   - ✅ /api/children - Child profiles
   - ✅ /api/meals - Meal logging
   - ✅ /api/foods - Food database
   - ✅ /api/videos - Video content
   - ✅ /api/quizzes - Quiz system
   - ✅ /api/reports - Analytics
   - ✅ /api/recommendations - ML recommendations

#### 🔨 What's Still Needed:

1. **Additional Controllers**
   - childController.js - Child management operations
   - reportController.js - Report generation
   - recommendationController.js - ML integration
   - foodController.js - Food database operations

2. **Services Layer**
   - emailService.js - Email notifications
   - notificationService.js - Push notifications
   - analyticsService.js - Data aggregation
   - mlService.js - Communication with Python ML API

3. **Database Seeding**
   - Seed 200+ food items with nutrition data
   - Seed 50+ educational videos
   - Seed 50+ quizzes with questions
   - Seed badge and reward data

---

### PHASE 2: React Native Mobile App 🚧 IN PROGRESS

#### ✅ What's Been Implemented:

1. **Project Structure**
   - ✅ React Native app initialized
   - ✅ Folder structure created
   - ✅ Package.json with all dependencies

2. **State Management**
   - ✅ Redux Toolkit store configured
   - ✅ Auth slice with login/register/logout
   - ✅ API service with axios

3. **Services**
   - ✅ API client with token management
   - ✅ All API endpoints mapped

#### 🔨 What's Still Needed:

1. **Navigation**
   - AppNavigator.js - Main navigation
   - AuthNavigator.js - Login/Register screens
   - ParentNavigator.js - Parent flow
   - ChildNavigator.js - Child flow

2. **Authentication Screens**
   - LoginScreen.js
   - SignupScreen.js
   - OnboardingScreen.js (multi-step wizard)

3. **Parent Screens**
   - ParentDashboard.js - Overview
   - MealLoggerScreen.js - Food selection
   - ChildManagementScreen.js - Manage children
   - ReportsScreen.js - Analytics

4. **Child Screens**
   - ChildDashboard.js - Gamified view
   - VideoPlayerScreen.js - Watch videos
   - QuizGameScreen.js - Interactive quiz
   - ProgressChartScreen.js - Sticker chart
   - ContentLibraryScreen.js - Browse videos

5. **Components**
   - Common (Button, Input, Card)
   - Meal (FoodGroupSelector, FoodItemPicker)
   - Video (VideoPlayer, VideoPlaylist)
   - Quiz (QuizQuestion, QuizResult, RewardAnimation)
   - Reports (MacroChart, ProgressTimeline)

6. **Redux Slices**
   - childSlice.js
   - mealSlice.js
   - videoSlice.js
   - quizSlice.js

---

### PHASE 3: Python ML Service 🔨 TO BE CREATED

#### What Needs to Be Built:

1. **Project Setup**
   ```
   ml-service/
   ├── app.py              # Flask/FastAPI main app
   ├── requirements.txt    # Python dependencies
   ├── models/             # ML models
   │   ├── acceptance_predictor.py
   │   ├── pattern_recognition.py
   │   └── recommender.py
   ├── services/           # Business logic
   │   ├── data_processor.py
   │   └── recommendation_engine.py
   └── utils/              # Helper functions
       └── ml_utils.py
   ```

2. **ML Models Required**
   - Food acceptance predictor (tracks food acceptance over time)
   - Pattern recognition (identifies food struggles and texture issues)
   - Recommendation engine (generates meal suggestions)
   - Macro optimizer (balances nutrition)

3. **API Endpoints**
   - POST /ml/acceptance/predict
   - POST /ml/patterns/analyze
   - POST /ml/recommendations/generate

---

## 🚀 QUICK START GUIDE

### Step 1: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
NODE_ENV=development
PORT=3000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF

# Start the server
npm run dev
```

### Step 2: Mobile App Setup

```bash
# Navigate to mobile
cd mobile

# Install dependencies
npm install

# iOS specific (macOS only)
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on iOS (in new terminal)
npm run ios

# Run on Android (in new terminal)
npm run android
```

### Step 3: Python ML Service Setup

```bash
# Navigate to ml-service
cd ml-service

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start ML service
python app.py
```

---

## 📝 CRITICAL IMPLEMENTATION DETAILS

### 1. Automatic Workflow Transitions ⚠️ CRITICAL

**This is the most important feature!**

When a parent logs a meal:
1. Meal is saved to database
2. Videos are AUTOMATICALLY triggered based on foods logged
3. Child is notified
4. When child opens app, videos auto-play
5. After videos finish, quiz AUTOMATICALLY launches
6. After quiz, rewards AUTOMATICALLY display
7. Dashboard AUTOMATICALLY updates

**Implementation in MealController (Already Done!):**
```javascript
// In mealController.js - logMeal function
// Lines 42-62 handle automatic video triggering
const triggeredVideos = await Video.find({
  $or: [
    { 'foodTags.protein': { $in: foodIds } },
    // ... other food groups
  ],
  'ageRange.min': { $lte: childAgeInMonths },
  'ageRange.max': { $gte: childAgeInMonths },
  isActive: true
}).limit(5);
```

### 2. Video Triggering Logic

Videos are matched based on:
- **Food groups** served (protein, carbs, vegetables, etc.)
- **Specific food items** (chicken, broccoli, apple, etc.)
- **Child's age** (age-appropriate content)

### 3. Quiz Scoring & Rewards

The quiz controller automatically:
- Grades answers
- Calculates percentage
- Awards stickers (1 per 20% score)
- Unlocks badges (perfect score, first quiz, etc.)
- Updates child's rewards

### 4. Food Acceptance Tracking

The ML service will track:
- Initial offerings (often 0% consumption)
- Subsequent offerings over time
- Trend from "hesitant" to "accepted"
- Generate acceptance score (0-100)

---

## 🗺️ IMPLEMENTATION ROADMAP

### Week 1-2: Complete Backend ✅ MOSTLY DONE
- [x] Set up server and database
- [x] Create all models
- [x] Implement auth system
- [x] Create core controllers
- [ ] Add remaining controllers
- [ ] Create service layer
- [ ] Seed database

### Week 3-4: Mobile App Foundation
- [ ] Complete navigation setup
- [ ] Build authentication screens
- [ ] Implement onboarding flow
- [ ] Create parent dashboard
- [ ] Build meal logger

### Week 5-6: Learning Module
- [ ] Video player component
- [ ] Video playlist management
- [ ] Quiz game interface
- [ ] Reward animation system
- [ ] Progress tracking

### Week 7-8: Reporting & Analytics
- [ ] Parent reports
- [ ] Child progress charts
- [ ] Consumption analytics
- [ ] Sticker chart display

### Week 9-10: ML Integration
- [ ] Set up Python ML service
- [ ] Build ML models
- [ ] Integrate with backend
- [ ] Test recommendations

### Week 11-12: Testing & Polish
- [ ] Unit testing
- [ ] Integration testing
- [ ] UI/UX refinements
- [ ] Performance optimization
- [ ] Beta testing

---

## 🎨 UI/UX GUIDELINES

### Color Scheme
```javascript
// constants/colors.js
export const colors = {
  primary: '#6C63FF',      // Purple
  secondary: '#FF6B6B',    // Coral
  success: '#51CF66',      // Green
  warning: '#FFD93D',      // Yellow
  error: '#FF6B6B',        // Red
  
  // Food groups
  protein: '#FF6B6B',      // Red
  carbs: '#FFD93D',        // Yellow
  fruit: '#FF8787',        // Pink
  dairy: '#74C0FC',        // Blue
  vegetables: '#51CF66',   // Green
  fats: '#FFB946',         // Orange
  
  // Neutrals
  background: '#F8F9FA',
  surface: '#FFFFFF',
  text: '#2D3436',
  textLight: '#636E72',
  border: '#DFE6E9',
};
```

### Typography
- Headers: Bold, large (24-32pt)
- Body: Regular (16-18pt)
- Captions: Light (12-14pt)

### Component Guidelines
- **Buttons**: Rounded corners (12px), bold text, clear call-to-action
- **Cards**: Shadow elevation, white background, rounded (16px)
- **Icons**: Use Food icons for visual appeal
- **Animations**: Smooth transitions (300-500ms), Lottie for rewards

---

## 📊 DATA REQUIREMENTS

### Food Database (Minimum 200 items)

#### Proteins (40 items)
```json
{
  "name": "Chicken Breast",
  "foodGroup": "protein",
  "foodSubname": "chicken",
  "nutrition": {
    "servingSize": 100,
    "servingUnit": "g",
    "macros": {
      "protein": 31,
      "carbs": 0,
      "fat": 3.6,
      "calories": 165
    }
  },
  "icon": "https://cdn.platefulapp.com/icons/chicken.png",
  "tags": ["lean", "poultry", "high-protein"],
  "allergens": []
}
```

#### Complete Food List Examples:
**Proteins**: Chicken, Beef, Pork, Fish (Salmon, Tuna, Cod), Tofu, Tempeh, Beans, Lentils, Eggs, Turkey, Duck, Lamb, Shrimp, etc.

**Carbs**: Rice, Pasta, Bread, Oats, Quinoa, Barley, Potatoes, Sweet Potatoes, Corn, Peas, etc.

**Vegetables**: Broccoli, Carrots, Spinach, Kale, Cauliflower, Bell Peppers, Tomatoes, Cucumbers, Lettuce, etc.

**Fruits**: Apples, Bananas, Oranges, Berries, Grapes, Melons, Pineapple, Mango, Peaches, Pears, etc.

**Dairy**: Milk, Cheese, Yogurt, Cottage Cheese, Sour Cream, Butter, Cream, etc.

**Fats**: Olive Oil, Avocado, Nuts, Seeds, Peanut Butter, Almond Butter, etc.

### Video Content (Minimum 50 videos)

#### Example Video Document:
```json
{
  "title": "Why Do We Need Protein?",
  "description": "Learn why protein helps you grow strong!",
  "videoUrl": "https://cdn.platefulapp.com/videos/protein-intro.mp4",
  "thumbnailUrl": "https://cdn.platefulapp.com/thumbnails/protein-intro.jpg",
  "duration": 180,
  "foodTags": {
    "protein": ["chicken", "beef", "fish", "tofu", "eggs"]
  },
  "ageRange": {
    "min": 24,
    "max": 72
  },
  "quizId": "quiz_protein_001"
}
```

### Quiz Content (Minimum 50 quizzes)

#### Example Quiz Document:
```json
{
  "videoId": "video_protein_001",
  "title": "Protein Power Quiz",
  "questions": [
    {
      "questionId": "q1",
      "questionText": "What does protein help build?",
      "questionType": "multiple-choice",
      "options": [
        { "optionId": "a", "text": "Muscles", "isCorrect": true },
        { "optionId": "b", "text": "Toys", "isCorrect": false },
        { "optionId": "c", "text": "Houses", "isCorrect": false }
      ],
      "points": 10,
      "explanation": "Protein helps build strong muscles!"
    }
  ],
  "passingScore": 70,
  "totalPoints": 100
}
```

---

## 🔐 SECURITY CHECKLIST

- [x] JWT authentication implemented
- [x] Password hashing with bcrypt
- [x] Rate limiting on API
- [x] CORS configuration
- [x] Helmet security headers
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (using Mongoose)
- [ ] XSS protection
- [ ] HTTPS in production
- [ ] Environment variables for secrets
- [ ] COPPA compliance for children's data

---

## 🧪 TESTING STRATEGY

### Backend Testing
```bash
# Unit tests
npm test

# API endpoint testing
npm run test:api

# Integration tests
npm run test:integration
```

### Mobile Testing
```bash
# Unit tests
npm test

# E2E tests (Detox)
npm run test:e2e

# iOS
npm run test:ios

# Android
npm run test:android
```

---

## 📱 APP STORE SUBMISSION

### iOS App Store
1. Apple Developer Account ($99/year)
2. App Store Connect setup
3. Screenshots (6.5", 5.5" iPhone)
4. App icon (1024x1024)
5. Privacy policy URL
6. Age rating (4+)
7. App description and keywords
8. TestFlight beta testing

### Google Play Store
1. Google Play Console ($25 one-time)
2. Screenshots (phone, tablet)
3. Feature graphic (1024x500)
4. App icon (512x512)
5. Privacy policy URL
6. Content rating
7. App description
8. Beta track testing

---

## 🐛 TROUBLESHOOTING

### Common Issues

**MongoDB Connection Failed**
```bash
# Check MongoDB URI
echo $MONGODB_URI

# Test connection
mongosh "your_connection_string"
```

**JWT Token Invalid**
```bash
# Regenerate JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**React Native Metro Won't Start**
```bash
# Clear cache
npx react-native start --reset-cache

# Clean build
cd android && ./gradlew clean && cd ..
cd ios && rm -rf Pods && pod install && cd ..
```

---

## 📚 NEXT STEPS

### Immediate Actions (This Week)

1. **Complete Backend Controllers**
   - Create childController.js
   - Create reportController.js
   - Create foodController.js
   - Create recommendationController.js

2. **Seed Database**
   - Run seed script with food data
   - Add video metadata
   - Create quiz questions
   - Add badge definitions

3. **Start Mobile Screens**
   - Build navigation
   - Create LoginScreen
   - Create SignupScreen
   - Start ParentDashboard

### Next Week

4. **Meal Logging Flow**
   - Food group selection UI
   - Food item picker with icons
   - Portion estimation
   - Meal submission with auto-trigger

5. **Video Player**
   - Video playback component
   - Progress tracking
   - Auto-play next video
   - Auto-launch quiz when done

---

## 🎓 LEARNING RESOURCES

- **React Native**: https://reactnative.dev/
- **MongoDB**: https://university.mongodb.com/
- **Express.js**: https://expressjs.com/
- **Redux Toolkit**: https://redux-toolkit.js.org/
- **Python ML**: https://scikit-learn.org/

---

## 👥 TEAM CONTACT

**Backend Developer**: Focus on Node.js API and MongoDB
**Frontend Developer**: Focus on React Native mobile app
**ML Engineer**: Focus on Python ML service
**Product Manager**: Overall coordination and testing

---

**Document Version**: 1.0  
**Last Updated**: October 28, 2025  
**Status**: 🚧 Active Development  
**Next Review**: After Phase 2 completion

---

## 🎯 SUCCESS CRITERIA

The app is ready for beta launch when:
- ✅ All backend API endpoints working
- ✅ Mobile app can register/login users
- ✅ Parents can create child profiles
- ✅ Parents can log meals
- ✅ Videos automatically trigger after meal logging
- ✅ Children can watch videos
- ✅ Quizzes automatically launch after videos
- ✅ Scoring and rewards working
- ✅ Reports display correctly
- ✅ ML recommendations generating
- ✅ 200+ foods in database
- ✅ 50+ videos with quizzes
- ✅ All automatic transitions working smoothly

---

**REMEMBER**: The key differentiator of Plateful is the **automatic workflow** from meal logging → videos → quiz → rewards. Make sure this works flawlessly!

---

END OF IMPLEMENTATION GUIDE
