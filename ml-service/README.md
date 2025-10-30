# Plateful ML Service

AI-powered recommendation engine for personalized nutrition guidance.

## 🎯 Overview

The ML Service provides intelligent recommendations for:
- **Food Recommendations** - Personalized food suggestions based on child's history
- **Macro Targets** - Age-appropriate nutrient targets
- **Pattern Analysis** - Eating pattern insights and trends
- **Next Food Suggestions** - Smart suggestions for food introduction

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- pip

### Installation

1. Clone and navigate to ml-service:
```bash
cd plateful-app/ml-service
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure environment:
```bash
cp .env.example .env
# Edit .env with your settings
```

5. Run the service:
```bash
python app.py
```

The service will start on `http://localhost:5000`

## 📡 API Endpoints

### Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "plateful-ml-service",
  "version": "1.0.0",
  "timestamp": "2025-10-28T12:00:00Z"
}
```

---

### Get Food Recommendations
```http
POST /api/recommendations/foods
```

**Request Body:**
```json
{
  "childId": "child123",
  "age": "18mons",
  "baselineFoodExperience": {
    "protein": "rarely",
    "vegetables": "sometimes",
    "carbs": "often",
    "fruit": "sometimes",
    "dairy": "often",
    "fats": "rarely"
  },
  "mealHistory": [
    {
      "dateTime": "2025-10-28T08:00:00Z",
      "mealType": "breakfast",
      "foodsServed": [
        {
          "foodName": "Banana",
          "foodGroup": "fruit",
          "consumptionLevel": "all"
        }
      ]
    }
  ],
  "dietaryRestrictions": {
    "allergies": ["peanuts"],
    "cultural": [],
    "preferences": []
  }
}
```

**Response:**
```json
{
  "success": true,
  "childId": "child123",
  "recommendations": [
    {
      "foodName": "Chicken",
      "foodGroup": "protein",
      "score": 8.5,
      "difficulty": "easy",
      "reason": "Building experience with protein",
      "priority": "high"
    },
    {
      "foodName": "Carrots",
      "foodGroup": "vegetables",
      "score": 7.2,
      "difficulty": "easy",
      "reason": "Great time to reintroduce vegetables",
      "priority": "high"
    }
  ],
  "generatedAt": "2025-10-28T12:00:00Z"
}
```

---

### Calculate Macro Targets
```http
POST /api/recommendations/macros
```

**Request Body:**
```json
{
  "childId": "child123",
  "age": "18mons",
  "gender": "male",
  "activityLevel": "moderate"
}
```

**Response:**
```json
{
  "success": true,
  "childId": "child123",
  "macroTargets": {
    "dailyCalories": 1200,
    "baseCalories": 1000,
    "activityMultiplier": 1.2,
    "macros": {
      "protein": {
        "grams": 60,
        "calories": 240,
        "percentage": 20
      },
      "carbs": {
        "grams": 150,
        "calories": 600,
        "percentage": 50
      },
      "fats": {
        "grams": 40,
        "calories": 360,
        "percentage": 30
      }
    },
    "servings": {
      "protein": {"servings": 2, "size": "2-3 tbsp"},
      "vegetables": {"servings": 3, "size": "2-3 tbsp"},
      "fruit": {"servings": 2, "size": "2-3 tbsp"},
      "grains": {"servings": 4, "size": "1/4 cup"},
      "dairy": {"servings": 2, "size": "8 oz"}
    },
    "ageGroup": "12-23 months",
    "notes": [
      "Transition to whole milk at 12 months",
      "Offer variety in textures and flavors",
      "Establish regular meal and snack times"
    ]
  },
  "calculatedAt": "2025-10-28T12:00:00Z"
}
```

---

### Analyze Eating Patterns
```http
POST /api/recommendations/patterns
```

**Request Body:**
```json
{
  "childId": "child123",
  "mealHistory": [...],
  "timeframe": "week"
}
```

**Response:**
```json
{
  "success": true,
  "childId": "child123",
  "patterns": {
    "timeframe": "week",
    "totalMeals": 21,
    "foodGroupDistribution": {
      "protein": {"count": 15, "percentage": 23.8},
      "vegetables": {"count": 12, "percentage": 19.0},
      "fruit": {"count": 18, "percentage": 28.6}
    },
    "mealTypePatterns": {
      "breakfast": {
        "count": 7,
        "topFoodGroups": [
          {"group": "fruit", "count": 6},
          {"group": "dairy", "count": 5}
        ]
      }
    },
    "consumptionTrends": {
      "overallConsumption": 2.8,
      "overallAcceptanceRate": 70.0,
      "groupAcceptance": {
        "protein": {"averageScore": 2.5, "acceptanceRate": 62.5}
      }
    },
    "varietyScore": {
      "score": 75.5,
      "uniqueFoods": 15,
      "foodGroupsCovered": 6,
      "rating": "Good"
    },
    "consistencyScore": {
      "score": 85,
      "mealsPerDay": 3.0,
      "rating": "Excellent"
    },
    "insights": [
      "Great food variety! 15 different foods tried.",
      "Good acceptance rate of 70%. Keep it up!"
    ],
    "recommendations": [
      "Add more vegetables to upcoming meals",
      "Keep up the great work with balanced nutrition!"
    ]
  },
  "analyzedAt": "2025-10-28T12:00:00Z"
}
```

---

### Get Next Food to Introduce
```http
POST /api/recommendations/next-food
```

**Request Body:**
```json
{
  "childId": "child123",
  "baselineFoodExperience": {...},
  "mealHistory": [...],
  "goal": "expand_vegetables"
}
```

**Response:**
```json
{
  "success": true,
  "childId": "child123",
  "nextFood": {
    "foodName": "Broccoli",
    "foodGroup": "vegetables",
    "score": 8.2,
    "difficulty": "medium",
    "reason": "Building experience with vegetables",
    "priority": "high"
  },
  "recommendedAt": "2025-10-28T12:00:00Z"
}
```

---

### Batch Recommendations
```http
POST /api/recommendations/batch
```

Get all recommendations in one request (foods, macros, patterns, next food).

**Request Body:**
```json
{
  "childId": "child123",
  "age": "18mons",
  "gender": "male",
  "baselineFoodExperience": {...},
  "mealHistory": [...],
  "dietaryRestrictions": {...}
}
```

**Response:**
```json
{
  "success": true,
  "childId": "child123",
  "recommendations": {
    "foods": [...],
    "macros": {...},
    "patterns": {...},
    "nextFood": {...}
  },
  "generatedAt": "2025-10-28T12:00:00Z"
}
```

## 🏗️ Architecture

### Services

#### `RecommendationEngine`
- Collaborative and content-based filtering
- Prioritizes foods based on:
  - Baseline experience levels
  - Recent meal history
  - Food group gaps
  - Age appropriateness
  - Dietary restrictions

#### `MacroCalculator`
- Age-based calorie calculations
- WHO/CDC growth standards
- Activity level adjustments
- Food group serving sizes

#### `PatternAnalyzer`
- Food group distribution analysis
- Meal type patterns
- Consumption trend tracking
- Variety and consistency scoring
- Actionable insights generation

## 🧪 Testing

```bash
# Run tests
pytest

# Run tests with coverage
pytest --cov=services --cov=utils

# Run specific test file
pytest tests/test_recommendation_engine.py
```

## 🐳 Docker

### Build Image
```bash
docker build -t plateful-ml-service .
```

### Run Container
```bash
docker run -p 5000:5000 --env-file .env plateful-ml-service
```

### Docker Compose
```yaml
services:
  ml-service:
    build: ./ml-service
    ports:
      - "5000:5000"
    environment:
      - FLASK_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/plateful
    depends_on:
      - mongo
```

## 📊 Algorithm Details

### Food Recommendation Scoring

```python
score = base_priority_score + difficulty_bonus - recency_penalty + random_factor

where:
- base_priority_score: Based on food group experience (less experience = higher priority)
- difficulty_bonus: Easier foods get higher scores
- recency_penalty: Recently served foods get lower scores
- random_factor: Adds variety to recommendations
```

### Variety Score Calculation

```python
variety_score = (unique_foods * 5) + (food_groups_covered * 6.67)

Maximum score: 100
- 60 points from food variety (12+ unique foods)
- 40 points from food group coverage (6 groups)
```

### Acceptance Rate

```python
acceptance_rate = (avg_consumption_level / 4) * 100

Consumption levels:
- none: 0
- tasted: 1
- some: 2
- most: 3
- all: 4
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `FLASK_ENV` | Environment (development/production) | `development` |
| `DEBUG` | Enable debug mode | `True` |
| `PORT` | Server port | `5000` |
| `LOG_LEVEL` | Logging level | `INFO` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/plateful` |
| `RECOMMENDATION_LIMIT` | Max recommendations to return | `10` |

## 📝 Response Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request (validation error) |
| 404 | Endpoint not found |
| 500 | Internal server error |

## 🚀 Deployment

### Production Checklist

- [ ] Set `FLASK_ENV=production`
- [ ] Set `DEBUG=False`
- [ ] Configure proper `MONGODB_URI`
- [ ] Set up CORS origins
- [ ] Enable HTTPS
- [ ] Set up monitoring/logging
- [ ] Configure health checks
- [ ] Set resource limits

### Scaling

The ML service is stateless and can be horizontally scaled:

```bash
# Scale with Docker Swarm
docker service scale plateful-ml-service=3

# Scale with Kubernetes
kubectl scale deployment ml-service --replicas=3
```

## 📚 Integration with Backend

The Node.js backend calls the ML service:

```javascript
// In backend/services/mlService.js
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5000';

async function getFoodRecommendations(childData) {
  const response = await axios.post(
    `${ML_SERVICE_URL}/api/recommendations/foods`,
    childData
  );
  return response.data.recommendations;
}
```

## 🔍 Monitoring

### Health Check
```bash
curl http://localhost:5000/health
```

### Logs
```bash
# View logs (Docker)
docker logs -f plateful-ml-service

# View logs (systemd)
journalctl -u plateful-ml-service -f
```

## 🤝 Contributing

1. Create feature branch
2. Write tests for new features
3. Ensure tests pass: `pytest`
4. Format code: `black .`
5. Lint code: `flake8`
6. Submit pull request

## 📄 License

MIT License - See LICENSE file for details

## 📞 Support

For issues or questions:
- GitHub Issues: https://github.com/your-org/plateful/issues
- Email: support@plateful.com

---

**Built with ❤️ for healthy kids**
