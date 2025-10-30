# 📡 PLATEFUL API DOCUMENTATION

Complete API reference for the Plateful backend server.

**Base URL**: `http://localhost:3000/api`  
**Version**: 1.0.0  
**Last Updated**: October 29, 2025

---

## 🔐 AUTHENTICATION

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Auth Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "parent@example.com",
  "password": "password123",
  "name": "Parent Name"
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

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Forgot Password
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "parent@example.com"
}
```

#### Reset Password
```http
POST /api/auth/reset-password/:token
Content-Type: application/json

{
  "password": "newpassword123"
}
```

---

## 👤 USERS

### Get User Profile
```http
GET /api/users/profile
Authorization: Bearer <token>
```

### Update User Profile
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "newemail@example.com"
}
```

### Update Password
```http
PUT /api/users/password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword"
}
```

---

## 👶 CHILDREN

### Create Child Profile
```http
POST /api/children
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Child Name",
  "dateOfBirth": "2023-01-15",
  "age": "12mons",
  "gender": "female",
  "baselineFoodExperience": {
    "protein": "rarely",
    "vegetables": "sometimes",
    "fruit": "often",
    "carbs": "often",
    "dairy": "sometimes"
  },
  "dietaryRestrictions": {
    "allergies": ["peanuts"],
    "cultural": [],
    "preferences": []
  }
}
```

### Get All Children
```http
GET /api/children
Authorization: Bearer <token>
```

### Get Single Child
```http
GET /api/children/:childId
Authorization: Bearer <token>
```

### Update Child
```http
PUT /api/children/:childId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "age": "18mons"
}
```

### Delete Child
```http
DELETE /api/children/:childId
Authorization: Bearer <token>
```

---

## 🍽️ MEALS

### Create Meal
```http
POST /api/meals
Authorization: Bearer <token>
Content-Type: application/json

{
  "child": "childId",
  "mealType": "lunch",
  "date": "2025-10-29T12:00:00Z",
  "foods": [
    {
      "foodItem": "foodId",
      "quantity": 1,
      "consumed": 3
    }
  ]
}
```

### Get Child Meals
```http
GET /api/meals/child/:childId
Authorization: Bearer <token>
```

Query parameters:
- `startDate` - Filter by start date (ISO format)
- `endDate` - Filter by end date (ISO format)
- `mealType` - Filter by meal type (breakfast, lunch, dinner, snack)

### Get Single Meal
```http
GET /api/meals/:mealId
Authorization: Bearer <token>
```

### Update Meal
```http
PUT /api/meals/:mealId
Authorization: Bearer <token>
Content-Type: application/json

{
  "foods": [
    {
      "foodItem": "foodId",
      "quantity": 1,
      "consumed": 4
    }
  ]
}
```

### Delete Meal
```http
DELETE /api/meals/:mealId
Authorization: Bearer <token>
```

---

## 🥗 FOODS

### Get All Foods
```http
GET /api/foods
```

Query parameters:
- `foodGroup` - Filter by food group
- `ageAppropriate` - Filter by age
- `allergens` - Filter by allergens
- `search` - Search by name

### Get Single Food
```http
GET /api/foods/:foodId
```

### Search Foods
```http
GET /api/foods/search
```

Query parameters:
- `q` - Search query
- `foodGroup` - Filter by food group

---

## 🎥 VIDEOS

### Get All Videos
```http
GET /api/videos
```

Query parameters:
- `category` - Filter by category
- `ageGroup` - Filter by age group
- `difficulty` - Filter by difficulty

### Get Single Video
```http
GET /api/videos/:videoId
```

### Get Videos by Food Group
```http
GET /api/videos/category/:foodGroup
```

### Mark Video as Watched
```http
POST /api/videos/:videoId/watch
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "childId",
  "watchTime": 180,
  "completed": true
}
```

---

## 🎮 QUIZZES

### Get All Quizzes
```http
GET /api/quizzes
```

Query parameters:
- `relatedFoodGroup` - Filter by food group
- `difficulty` - Filter by difficulty
- `ageGroup` - Filter by age group

### Get Single Quiz
```http
GET /api/quizzes/:quizId
```

### Submit Quiz Answer
```http
POST /api/quizzes/:quizId/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "childId",
  "answers": [0, 1, 2],
  "timeSpent": 120
}
```

Response:
```json
{
  "score": 30,
  "totalQuestions": 3,
  "correctAnswers": 3,
  "percentage": 100,
  "isPerfect": true,
  "stickersAwarded": 2,
  "badgesEarned": ["Perfect Score"]
}
```

---

## 🔔 NOTIFICATIONS

### Get User Notifications
```http
GET /api/notifications
Authorization: Bearer <token>
```

Response:
```json
{
  "notifications": [
    {
      "_id": "notificationId",
      "title": "New Video Available!",
      "body": "Check out 'All About Broccoli'",
      "type": "new_video",
      "read": false,
      "createdAt": "2025-10-29T12:00:00Z"
    }
  ],
  "unreadCount": 5
}
```

### Mark Notification as Read
```http
POST /api/notifications/:id/read
Authorization: Bearer <token>
```

### Mark All as Read
```http
POST /api/notifications/read-all
Authorization: Bearer <token>
```

### Delete Notification
```http
DELETE /api/notifications/:id
Authorization: Bearer <token>
```

### Subscribe Device
```http
POST /api/notifications/subscribe
Authorization: Bearer <token>
Content-Type: application/json

{
  "deviceToken": "device-fcm-token",
  "platform": "ios"
}
```

### Unsubscribe Device
```http
POST /api/notifications/unsubscribe
Authorization: Bearer <token>
Content-Type: application/json

{
  "deviceToken": "device-fcm-token"
}
```

### Send Test Notification (Dev Only)
```http
POST /api/notifications/test
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Test Title",
  "body": "Test Message",
  "data": { "key": "value" }
}
```

---

## 📊 ANALYTICS

### Get Child Analytics
```http
GET /api/analytics/child/:childId?timeframe=week
Authorization: Bearer <token>
```

Query parameters:
- `timeframe` - "week" or "month" (default: "week")

Response:
```json
{
  "timeframe": "week",
  "totalMeals": 21,
  "meals": {
    "totalFoodsServed": 63,
    "foodGroupDistribution": {
      "protein": { "count": 15, "percentage": 23.8 },
      "vegetables": { "count": 12, "percentage": 19.0 }
    },
    "averageConsumption": 2.8,
    "acceptanceRate": 70.0
  },
  "videos": {
    "totalWatched": 8,
    "completed": 6,
    "completionRate": 75.0,
    "averageWatchTime": 165
  },
  "quizzes": {
    "totalQuizzes": 5,
    "averageScore": 85.0,
    "perfectScores": 2
  },
  "varietyScore": {
    "score": 75.5,
    "uniqueFoods": 15,
    "rating": "Good"
  }
}
```

### Get Parent Dashboard
```http
GET /api/analytics/dashboard
Authorization: Bearer <token>
```

Response includes aggregate data for all children.

### Get Food Variety Score
```http
GET /api/analytics/variety/:childId?days=30
Authorization: Bearer <token>
```

Query parameters:
- `days` - Number of days to analyze (default: 30)

Response:
```json
{
  "score": 75.5,
  "uniqueFoods": 15,
  "foodGroups": {
    "protein": 4,
    "vegetables": 6,
    "fruit": 3,
    "carbs": 2,
    "dairy": 1
  },
  "rating": "Good",
  "recommendations": [
    "Try adding more variety in the carbs group",
    "Excellent vegetable variety!"
  ]
}
```

### Get Engagement Metrics
```http
GET /api/analytics/engagement/:childId?days=7
Authorization: Bearer <token>
```

Query parameters:
- `days` - Number of days to analyze (default: 7)

### Get Consumption Trends
```http
GET /api/analytics/trends/:childId?days=30
Authorization: Bearer <token>
```

Query parameters:
- `days` - Number of days to analyze (default: 30)

### Get Learning Progress
```http
GET /api/analytics/learning/:childId
Authorization: Bearer <token>
```

### Export Analytics
```http
GET /api/analytics/export/:childId?format=json&timeframe=month
Authorization: Bearer <token>
```

Query parameters:
- `format` - "json" or "csv" (default: "json")
- `timeframe` - "week" or "month" (default: "month")

### Get Platform Statistics (Admin)
```http
GET /api/analytics/stats
Authorization: Bearer <token>
```

---

## 🤖 ML RECOMMENDATIONS

### Get Food Recommendations
```http
POST /api/ml/recommendations
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "childId"
}
```

Response:
```json
{
  "recommendations": [
    {
      "food": "Chicken Breast",
      "foodGroup": "protein",
      "score": 0.92,
      "reason": "High acceptance rate, good protein source"
    }
  ],
  "confidence": 0.85,
  "diversityScore": 0.78
}
```

### Calculate Macros
```http
POST /api/ml/macros
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "childId"
}
```

Response:
```json
{
  "dailyCalories": 1200,
  "protein": { "grams": 30, "percentage": 25 },
  "carbs": { "grams": 150, "percentage": 50 },
  "fats": { "grams": 33, "percentage": 25 }
}
```

### Analyze Eating Patterns
```http
POST /api/ml/patterns
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "childId",
  "days": 30
}
```

Response:
```json
{
  "patterns": {
    "mealTimings": "Regular breakfast at 8am",
    "preferences": ["Sweet fruits", "Crunchy vegetables"],
    "challenges": ["Protein acceptance low"]
  },
  "insights": [
    "Child prefers breakfast foods",
    "Introduce proteins gradually"
  ]
}
```

### Get Next Food Suggestion
```http
POST /api/ml/next-food
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "childId",
  "mealType": "lunch"
}
```

Response:
```json
{
  "suggestion": "Grilled Chicken Strips",
  "foodGroup": "protein",
  "confidence": 0.88,
  "reasoning": "Similar to previously accepted foods"
}
```

### Get Batch Recommendations
```http
POST /api/ml/batch
Authorization: Bearer <token>
Content-Type: application/json

{
  "childId": "childId"
}
```

Response includes recommendations, macros, and patterns all at once.

### Check ML Service Health
```http
GET /api/ml/health
```

Response:
```json
{
  "available": true,
  "latency": 45,
  "version": "1.0.0"
}
```

### Get ML Service Stats
```http
GET /api/ml/stats
Authorization: Bearer <token>
```

Response:
```json
{
  "totalRequests": 1234,
  "successRate": 98.5,
  "averageLatency": 42,
  "cacheHitRate": 75.0
}
```

---

## 📈 REPORTS

### Get Meal Report
```http
GET /api/reports/meals/:childId
Authorization: Bearer <token>
```

Query parameters:
- `startDate` - Start date (ISO format)
- `endDate` - End date (ISO format)

### Get Progress Report
```http
GET /api/reports/progress/:childId
Authorization: Bearer <token>
```

### Get Nutrition Report
```http
GET /api/reports/nutrition/:childId
Authorization: Bearer <token>
```

---

## 🎯 RECOMMENDATIONS (Legacy)

### Get Personalized Recommendations
```http
GET /api/recommendations/:childId
Authorization: Bearer <token>
```

---

## 🏥 HEALTH CHECK

### Server Health
```http
GET /health
```

Response:
```json
{
  "success": true,
  "message": "Plateful API is running",
  "timestamp": "2025-10-29T12:00:00.000Z"
}
```

---

## 📝 RESPONSE CODES

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Server Error |
| 503 | Service Unavailable |

---

## 🔒 AUTHENTICATION

JWT tokens expire after 30 days by default. Include the token in all protected requests:

```javascript
const response = await fetch('http://localhost:3000/api/children', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

---

## 📊 PAGINATION

Some endpoints support pagination:

```http
GET /api/meals/child/:childId?page=1&limit=10
```

Response includes:
```json
{
  "data": [...],
  "page": 1,
  "totalPages": 5,
  "totalItems": 50
}
```

---

## 🚀 RATE LIMITING

API is rate-limited to prevent abuse:
- **100 requests per 15 minutes** per IP address
- Rate limit headers included in responses

---

## 🎯 BEST PRACTICES

1. **Always validate input** on client side before sending
2. **Cache responses** where appropriate
3. **Handle errors gracefully** with user-friendly messages
4. **Use HTTPS** in production
5. **Store tokens securely** (never in localStorage for web)
6. **Implement retry logic** for failed requests
7. **Monitor rate limits** and adjust requests accordingly

---

## 📞 SUPPORT

For API support or questions:
- Documentation: See README.md
- Issues: Check error logs
- ML Service: Ensure Python service is running on port 5000

---

**Last Updated**: October 29, 2025  
**API Version**: 1.0.0  
**Status**: Production Ready ✅
