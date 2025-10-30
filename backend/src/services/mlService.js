/**
 * ML Service - Communication with Python ML API
 * Handles AI-powered recommendations and analytics
 */

const axios = require('axios');

class MLService {
  constructor() {
    this.baseURL = process.env.ML_SERVICE_URL || 'http://localhost:5000';
    this.timeout = 10000; // 10 seconds
    
    // Create axios instance
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`ML Service Request: ${config.method.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('ML Service Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        console.log(`ML Service Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('ML Service Response Error:', error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Check if ML service is available
   */
  async healthCheck() {
    try {
      const response = await this.client.get('/health');
      return {
        available: true,
        status: response.data.status,
        version: response.data.version,
      };
    } catch (error) {
      console.error('ML Service health check failed:', error.message);
      return {
        available: false,
        error: error.message,
      };
    }
  }

  /**
   * Get personalized food recommendations
   */
  async getFoodRecommendations(childData) {
    try {
      const requestData = {
        childId: childData.childId?.toString(),
        age: childData.age,
        baselineFoodExperience: childData.baselineFoodExperience || {},
        mealHistory: this.formatMealHistory(childData.mealHistory || []),
        dietaryRestrictions: childData.dietaryRestrictions || {
          allergies: [],
          cultural: [],
          preferences: [],
        },
      };

      const response = await this.client.post(
        '/api/recommendations/foods',
        requestData
      );

      return response.data.recommendations || [];
    } catch (error) {
      console.error('Error getting food recommendations:', error.message);
      // Return empty array if ML service fails
      return [];
    }
  }

  /**
   * Calculate macro nutrient targets
   */
  async calculateMacros(childData) {
    try {
      const requestData = {
        childId: childData.childId?.toString(),
        age: childData.age,
        gender: childData.gender || 'unspecified',
        activityLevel: childData.activityLevel || 'moderate',
      };

      const response = await this.client.post(
        '/api/recommendations/macros',
        requestData
      );

      return response.data.macroTargets || null;
    } catch (error) {
      console.error('Error calculating macros:', error.message);
      return null;
    }
  }

  /**
   * Analyze eating patterns
   */
  async analyzePatterns(childData) {
    try {
      const requestData = {
        childId: childData.childId?.toString(),
        mealHistory: this.formatMealHistory(childData.mealHistory || []),
        timeframe: childData.timeframe || 'week',
      };

      const response = await this.client.post(
        '/api/recommendations/patterns',
        requestData
      );

      return response.data.patterns || null;
    } catch (error) {
      console.error('Error analyzing patterns:', error.message);
      return null;
    }
  }

  /**
   * Get next food to introduce
   */
  async getNextFood(childData) {
    try {
      const requestData = {
        childId: childData.childId?.toString(),
        baselineFoodExperience: childData.baselineFoodExperience || {},
        mealHistory: this.formatMealHistory(childData.mealHistory || []),
        goal: childData.goal || 'balanced',
      };

      const response = await this.client.post(
        '/api/recommendations/next-food',
        requestData
      );

      return response.data.nextFood || null;
    } catch (error) {
      console.error('Error getting next food:', error.message);
      return null;
    }
  }

  /**
   * Get batch recommendations (all at once)
   */
  async getBatchRecommendations(childData) {
    try {
      const requestData = {
        childId: childData.childId?.toString(),
        age: childData.age,
        gender: childData.gender || 'unspecified',
        baselineFoodExperience: childData.baselineFoodExperience || {},
        mealHistory: this.formatMealHistory(childData.mealHistory || []),
        dietaryRestrictions: childData.dietaryRestrictions || {
          allergies: [],
          cultural: [],
          preferences: [],
        },
      };

      const response = await this.client.post(
        '/api/recommendations/batch',
        requestData
      );

      return response.data.recommendations || {};
    } catch (error) {
      console.error('Error getting batch recommendations:', error.message);
      return {};
    }
  }

  /**
   * Format meal history for ML service
   */
  formatMealHistory(meals) {
    return meals.map(meal => ({
      dateTime: meal.dateTime || meal.date || new Date().toISOString(),
      mealType: meal.mealType || 'snack',
      foodsServed: (meal.foodsServed || []).map(food => ({
        foodName: food.food?.name || food.foodName || 'Unknown',
        foodGroup: food.food?.foodGroup || food.foodGroup || 'unknown',
        consumptionLevel: food.consumptionLevel || 'none',
      })),
    }));
  }

  /**
   * Get recommendations with fallback
   * Returns recommendations from ML service or default recommendations
   */
  async getRecommendationsWithFallback(childData) {
    try {
      // Try to get recommendations from ML service
      const recommendations = await this.getFoodRecommendations(childData);
      
      if (recommendations && recommendations.length > 0) {
        return {
          source: 'ml_service',
          recommendations,
        };
      }

      // Fallback to basic recommendations
      return {
        source: 'fallback',
        recommendations: this.getBasicRecommendations(childData),
      };
    } catch (error) {
      console.error('Error in getRecommendationsWithFallback:', error);
      return {
        source: 'fallback',
        recommendations: this.getBasicRecommendations(childData),
      };
    }
  }

  /**
   * Basic recommendations (fallback when ML service unavailable)
   */
  getBasicRecommendations(childData) {
    const baseline = childData.baselineFoodExperience || {};
    const recommendations = [];

    // Recommend based on baseline experience
    const foodGroups = {
      protein: ['Chicken', 'Eggs', 'Fish', 'Tofu', 'Beans'],
      vegetables: ['Carrots', 'Broccoli', 'Peas', 'Sweet Potato', 'Spinach'],
      carbs: ['Rice', 'Pasta', 'Bread', 'Oatmeal', 'Quinoa'],
      fruit: ['Banana', 'Apple', 'Berries', 'Orange', 'Mango'],
      dairy: ['Milk', 'Yogurt', 'Cheese', 'Cottage Cheese'],
      fats: ['Avocado', 'Nut Butter', 'Olive Oil', 'Seeds'],
    };

    // Prioritize food groups with less experience
    Object.keys(foodGroups).forEach(group => {
      const experience = baseline[group] || 'never';
      if (experience === 'never' || experience === 'rarely') {
        foodGroups[group].forEach(food => {
          recommendations.push({
            foodName: food,
            foodGroup: group,
            score: experience === 'never' ? 9 : 7,
            difficulty: 'easy',
            reason: `Building experience with ${group}`,
            priority: 'high',
          });
        });
      }
    });

    // Return top 10
    return recommendations.slice(0, 10);
  }

  /**
   * Get analytics summary from ML service
   */
  async getMLAnalytics(childData) {
    try {
      const [patterns, macros] = await Promise.all([
        this.analyzePatterns(childData),
        this.calculateMacros(childData),
      ]);

      return {
        patterns,
        macros,
        generatedAt: new Date(),
      };
    } catch (error) {
      console.error('Error getting ML analytics:', error.message);
      return null;
    }
  }

  /**
   * Validate child data before sending to ML service
   */
  validateChildData(childData) {
    if (!childData.age) {
      throw new Error('Age is required for ML recommendations');
    }

    // Ensure age is in correct format
    if (typeof childData.age === 'number') {
      // Convert age in months to string format
      if (childData.age < 24) {
        childData.age = `${childData.age}mons`;
      } else {
        childData.age = `${Math.floor(childData.age / 12)}years`;
      }
    }

    return true;
  }

  /**
   * Retry request with exponential backoff
   */
  async retryRequest(requestFn, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await requestFn();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        
        const delay = Math.pow(2, i) * 1000; // 1s, 2s, 4s
        console.log(`Retry ${i + 1}/${maxRetries} after ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  /**
   * Get service statistics
   */
  async getServiceStats() {
    try {
      const health = await this.healthCheck();
      return {
        baseURL: this.baseURL,
        available: health.available,
        status: health.status,
        version: health.version,
        lastChecked: new Date(),
      };
    } catch (error) {
      return {
        baseURL: this.baseURL,
        available: false,
        error: error.message,
        lastChecked: new Date(),
      };
    }
  }
}

module.exports = new MLService();