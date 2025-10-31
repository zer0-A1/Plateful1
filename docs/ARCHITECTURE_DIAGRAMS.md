# PLATEFUL APP - SYSTEM ARCHITECTURE & DATA FLOWS

## 🏗️ HIGH-LEVEL ARCHITECTURE

```
┌──────────────────────────────────────────────────────────────────────┐
│                         PLATEFUL SYSTEM                               │
│                                                                       │
│  ┌────────────────┐         ┌──────────────┐         ┌───────────┐  │
│  │                │         │              │         │           │  │
│  │  React Native  │◄───────►│   Node.js    │◄───────►│  MongoDB  │  │
│  │  Mobile App    │  HTTP   │   Express    │  ODM    │   Atlas   │  │
│  │  (iOS/Android) │  +JWT   │     API      │ (Mongoose)│ Database │  │
│  │                │         │              │         │           │  │
│  └────────┬───────┘         └──────┬───────┘         └───────────┘  │
│           │                        │                                 │
│           │                        │ HTTP                            │
│           │                        ▼                                 │
│           │                 ┌──────────────┐                         │
│           │                 │   Python ML  │                         │
│           └────────────────►│   Service    │                         │
│                             │ (Flask/API)  │                         │
│                             └──────────────┘                         │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

External Services:
  - AWS S3 (Video/Image CDN)
  - Push Notification Service
  - Email Service
  - Analytics Platform
```

---

## 🔄 CORE DATA FLOWS

### 1. USER REGISTRATION FLOW

```
Mobile App                Backend API              Database
    │                         │                        │
    ├──► POST /auth/register  │                        │
    │    {email, password}    │                        │
    │                         ├──► Hash password       │
    │                         ├──► Create user   ─────►│
    │                         │                        │
    │                         │◄───── User saved ──────┤
    │                         ├──► Generate JWT        │
    │◄─── {token, user} ──────┤                        │
    │                         │                        │
    ├──► Store token locally  │                        │
    │                         │                        │
    └──► Navigate to Dashboard│                        │
```

---

### 2. MEAL LOGGING FLOW (CRITICAL!)

```
Mobile App                Backend API              Database              ML Service
    │                         │                        │                     │
Parent logs meal              │                        │                     │
    │                         │                        │                     │
    ├──► POST /api/meals      │                        │                     │
    │    {childId, foods}     │                        │                     │
    │                         ├──► Validate data       │                     │
    │                         ├──► Save meal     ─────►│                     │
    │                         │                        │                     │
    │                         │◄───── Meal saved ──────┤                     │
    │                         │                        │                     │
    │                    ⚡ AUTOMATIC TRIGGER ⚡       │                     │
    │                         │                        │                     │
    │                         ├──► Query videos by:    │                     │
    │                         │    - Food groups       │                     │
    │                         │    - Specific foods    │                     │
    │                         │    - Child's age ─────►│                     │
    │                         │                        │                     │
    │                         │◄───── 3-5 videos ──────┤                     │
    │                         │                        │                     │
    │                         ├──► Update meal with    │                     │
    │                         │    triggeredVideos ───►│                     │
    │                         │                        │                     │
    │◄─── {meal, videos} ─────┤                        │                     │
    │                         │                        │                     │
    └──► Navigate to          │                        │                     │
         VideoPlaylist         │                        │                     │
```

---

### 3. VIDEO WATCHING FLOW

```
Mobile App                Backend API              Database
    │                         │                        │
Child opens app               │                        │
    │                         │                        │
    ├──► GET /api/videos/     │                        │
    │    triggered/:mealId    │                        │
    │                         ├──► Get videos    ─────►│
    │                         │                        │
    │◄─── Video playlist ─────┤◄───── Videos ──────────┤
    │                         │                        │
    ├──► Play video 1         │                        │
    │                         │                        │
    ├──► POST /videos/watched │                        │
    │    {videoId, progress}  │                        │
    │                         ├──► Save watch    ─────►│
    │                         │    history             │
    │                         │                        │
Video completes (100%)        │                        │
    │                         │                        │
    ├──► Check if more videos │                        │
    │                         │                        │
If yes: Play next video       │                        │
If no: Continue to quiz       │                        │
    │                         │                        │
    └──► Navigate to          │                        │
         QuizGameScreen        │                        │
```

---

### 4. QUIZ SUBMISSION FLOW

```
Mobile App                Backend API              Database
    │                         │                        │
    ├──► GET /api/quizzes/    │                        │
    │    video/:videoId       │                        │
    │                         ├──► Get quiz      ─────►│
    │                         │                        │
    │◄─── Quiz questions ─────┤◄───── Quiz ────────────┤
    │                         │                        │
Child answers questions       │                        │
    │                         │                        │
    ├──► POST /quizzes/submit │                        │
    │    {childId, answers}   │                        │
    │                         │                        │
    │                    ⚡ AUTOMATIC SCORING ⚡        │
    │                         │                        │
    │                         ├──► Grade answers       │
    │                         ├──► Calculate score     │
    │                         ├──► Award stickers      │
    │                         ├──► Unlock badges       │
    │                         ├──► Save result   ─────►│
    │                         ├──► Update child  ─────►│
    │                         │    rewards             │
    │                         │                        │
    │◄─── {score, rewards} ───┤◄───── Saved ───────────┤
    │                         │                        │
    └──► Show reward          │                        │
         animation             │                        │
```

---

### 5. RECOMMENDATION GENERATION FLOW

```
Mobile App           Backend API         Database         ML Service
    │                    │                   │                 │
Parent requests          │                   │                 │
recommendations          │                   │                 │
    │                    │                   │                 │
    ├──► GET /api/       │                   │                 │
    │    recommendations  │                   │                 │
    │    /:childId        │                   │                 │
    │                    │                   │                 │
    │                    ├──► Get child ────►│                 │
    │                    │    data           │                 │
    │                    │                   │                 │
    │                    │◄───── Data ───────┤                 │
    │                    │                   │                 │
    │                    ├──► POST /ml/recommendations ───────►│
    │                    │    {childData}    │                 │
    │                    │                   │                 │
    │                    │                   │     ┌──────────┐│
    │                    │                   │     │ Analyze  ││
    │                    │                   │     │ patterns ││
    │                    │                   │     │          ││
    │                    │                   │     │ Generate ││
    │                    │                   │     │ suggestions││
    │                    │                   │     └──────────┘│
    │                    │                   │                 │
    │                    │◄───── Recommendations ──────────────┤
    │                    │                   │                 │
    │                    ├──► Save      ────►│                 │
    │                    │    recommendations│                 │
    │                    │                   │                 │
    │◄─── Suggestions ───┤                   │                 │
    │                    │                   │                 │
    └──► Display         │                   │                 │
         to parent        │                   │                 │
```

---

## 🗄️ DATABASE SCHEMA RELATIONSHIPS

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│  Users   │         │ Children │         │  Meals   │
│          │         │          │         │          │
│ _id      │────────►│ parentId │────────►│ childId  │
│ email    │ 1     * │ name     │ 1     * │ foodsServed│
│ password │         │ age      │         │ consumption│
│ children[]│        │ rewards  │         │ triggeredVideos[]│
└──────────┘         └────┬─────┘         └─────┬────┘
                          │                     │
                          │                     │
                    ┌─────▼─────┐         ┌─────▼────┐
                    │ Baseline  │         │  Videos  │
                    │Experience │         │          │
                    │           │         │ _id      │
                    │ protein[] │         │ title    │
                    │ vegetables[]│       │ foodTags{}│
                    └───────────┘         │ ageRange │
                                         │ quizId   │
                                         └────┬─────┘
                                              │
                                         ┌────▼─────┐
                                         │ Quizzes  │
                                         │          │
                                         │ questions[]│
                                         │ passingScore│
                                         └──────────┘

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│WatchHistory  │     │ QuizResults  │     │Recommendations│
│              │     │              │     │              │
│ childId      │     │ childId      │     │ childId      │
│ videoId      │     │ quizId       │     │ generatedAt  │
│ completionPct│     │ score        │     │ suggestions[]│
│ duration     │     │ stickersEarned│    │ macroTargets │
└──────────────┘     └──────────────┘     └──────────────┘
```

---

## 📊 API REQUEST/RESPONSE FLOW

### Example: Complete Meal → Video → Quiz Flow

```
1. PARENT LOGS MEAL
POST /api/meals
{
  "childId": "child_123",
  "mealType": "lunch",
  "foodsServed": [
    {"foodId": "chicken_001", "foodGroup": "protein"},
    {"foodId": "broccoli_001", "foodGroup": "vegetables"}
  ]
}
↓
RESPONSE:
{
  "success": true,
  "meal": {
    "id": "meal_456",
    "triggeredVideos": [
      {
        "id": "video_789",
        "title": "Why Protein Makes You Strong",
        "duration": 180,
        "quizId": "quiz_101"
      },
      {
        "id": "video_790",
        "title": "Broccoli: The Tree Vegetable",
        "duration": 150,
        "quizId": "quiz_102"
      }
    ]
  }
}

2. CHILD WATCHES VIDEO
POST /api/videos/watched
{
  "childId": "child_123",
  "videoId": "video_789",
  "mealId": "meal_456",
  "completionPercentage": 100
}
↓
RESPONSE:
{
  "success": true,
  "watchHistory": {
    "id": "watch_111",
    "isCompleted": true
  }
}

3. CHILD TAKES QUIZ
GET /api/quizzes/video/video_789
↓
RESPONSE:
{
  "success": true,
  "quiz": {
    "id": "quiz_101",
    "title": "Protein Power Quiz",
    "questions": [...]
  }
}

POST /api/quizzes/submit
{
  "childId": "child_123",
  "quizId": "quiz_101",
  "answers": [
    {"questionId": "q1", "selectedAnswer": "a"}
  ]
}
↓
RESPONSE:
{
  "success": true,
  "result": {
    "percentage": 80,
    "passed": true,
    "stickersEarned": 4,
    "badgesEarned": [
      {"badgeId": "quiz_champion", "name": "Quiz Champion"}
    ]
  },
  "childRewards": {
    "totalStickers": 24,
    "badges": [...]
  }
}
```

---

## 🔐 AUTHENTICATION FLOW

```
┌─────────────────────────────────────────────────────────┐
│                  JWT AUTHENTICATION                      │
└─────────────────────────────────────────────────────────┘

Mobile App              Backend API             Database
    │                       │                       │
    ├─► POST /auth/login   │                       │
    │   {email, password}  │                       │
    │                      │                       │
    │                      ├─► Find user    ──────►│
    │                      │                       │
    │                      │◄──── User ────────────┤
    │                      │                       │
    │                      ├─► Verify password     │
    │                      │   (bcrypt compare)    │
    │                      │                       │
    │                      ├─► Generate JWT        │
    │                      │   {userId, role}      │
    │                      │   Sign with secret    │
    │                      │                       │
    │◄──── {token, user} ──┤                       │
    │                      │                       │
    ├─► Store in AsyncStorage                     │
    │                      │                       │
    │                                               │
    │   SUBSEQUENT REQUESTS                        │
    │                      │                       │
    ├─► GET /api/children  │                       │
    │   Header: Authorization: Bearer <token>     │
    │                      │                       │
    │                      ├─► authMiddleware      │
    │                      │   - Extract token     │
    │                      │   - Verify signature  │
    │                      │   - Decode payload    │
    │                      │   - Attach user to req│
    │                      │                       │
    │                      ├─► Controller handles  │
    │                      │   request             │
    │                      │                       │
    │◄──── Response ───────┤                       │
```

---

## 🎮 STATE MANAGEMENT (REDUX)

```
┌─────────────────────────────────────────────────────────┐
│                    REDUX STORE                           │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │   Auth   │  │  Child   │  │   Meal   │  │ Video  │ │
│  │  Slice   │  │  Slice   │  │  Slice   │  │ Slice  │ │
│  │          │  │          │  │          │  │        │ │
│  │ -user    │  │ -list    │  │ -current │  │ -list  │ │
│  │ -token   │  │ -active  │  │ -history │  │ -queue │ │
│  │ -loading │  │ -loading │  │ -loading │  │ -current││
│  └──────────┘  └──────────┘  └──────────┘  └────────┘ │
│                                                          │
│  ┌──────────┐  ┌──────────┐                            │
│  │   Quiz   │  │  Report  │                            │
│  │  Slice   │  │  Slice   │                            │
│  │          │  │          │                            │
│  │ -current │  │ -data    │                            │
│  │ -results │  │ -loading │                            │
│  │ -loading │  │ -filters │                            │
│  └──────────┘  └──────────┘                            │
│                                                          │
└─────────────────────────────────────────────────────────┘

Component Flow:
Screen Component
      │
      ├─► useSelector(state => state.auth)
      ├─► useSelector(state => state.child)
      │
      └─► dispatch(login({email, password}))
              │
              ├─► API call to backend
              │
              └─► Update Redux state
                      │
                      └─► Re-render component
```

---

## 📱 MOBILE APP NAVIGATION STRUCTURE

```
Root Navigator
│
├─► Auth Navigator (if not authenticated)
│   ├─ LoginScreen
│   ├─ SignupScreen
│   └─ OnboardingScreen
│
└─► Main Navigator (if authenticated)
    │
    ├─► Parent Tab Navigator
    │   ├─ ParentDashboard
    │   ├─ MealLogger
    │   ├─ Reports
    │   └─ Settings
    │
    └─► Child Tab Navigator
        ├─ ChildDashboard
        ├─ VideoPlayer
        ├─ QuizGame
        ├─ ProgressChart
        └─ ContentLibrary

Modal Screens (stack on top):
├─ ChildManagementModal
├─ FoodSelectionModal
├─ QuizResultModal
└─ BadgeUnlockedModal
```

---

## 🚀 DEPLOYMENT ARCHITECTURE (PRODUCTION)

```
┌─────────────────────────────────────────────────────────┐
│                     AWS/Cloud                            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────┐         ┌──────────────┐               │
│  │   CloudFront│────────►│     S3       │               │
│  │     CDN     │         │ Video/Images │               │
│  └────────────┘         └──────────────┘               │
│                                                          │
│  ┌────────────┐         ┌──────────────┐               │
│  │   Load     │────────►│   EC2/ECS    │               │
│  │  Balancer  │         │   Node.js    │               │
│  └────────────┘         │     API      │               │
│                          └──────┬───────┘               │
│                                 │                        │
│  ┌────────────┐         ┌──────▼───────┐               │
│  │  MongoDB   │◄────────┤   Python ML  │               │
│  │   Atlas    │         │   Service    │               │
│  │  (Managed) │         │   (Lambda)   │               │
│  └────────────┘         └──────────────┘               │
│                                                          │
│  ┌────────────┐         ┌──────────────┐               │
│  │ CloudWatch │         │     SNS      │               │
│  │ Monitoring │         │ Notifications│               │
│  └────────────┘         └──────────────┘               │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 📈 SCALING CONSIDERATIONS

### Horizontal Scaling
```
                    ┌──────────────┐
Client ────────────►│ Load Balancer│
                    └──────┬───────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
         ▼                 ▼                 ▼
    ┌────────┐        ┌────────┐        ┌────────┐
    │ Node 1 │        │ Node 2 │        │ Node 3 │
    └───┬────┘        └───┬────┘        └───┬────┘
        │                 │                 │
        └─────────────────┼─────────────────┘
                          │
                          ▼
                    ┌──────────┐
                    │ MongoDB  │
                    │ Cluster  │
                    └──────────┘
```

---

This architecture supports:
- ✅ Automatic workflow transitions
- ✅ Real-time updates
- ✅ Scalable infrastructure
- ✅ Secure authentication
- ✅ ML-powered recommendations
- ✅ Multi-platform support (iOS/Android)

---

**Document Version**: 1.0  
**Last Updated**: October 28, 2025  
**Architecture Status**: Production-Ready
