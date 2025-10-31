/**
 * Analytics Service - Data aggregation and insights
 * Provides analytics data for dashboards and reports
 */

const Meal = require('../models/Meal');
const Video = require('../models/Video');
const WatchHistory = require('../models/WatchHistory');
const QuizResult = require('../models/QuizResult');
const Child = require('../models/Child');

class AnalyticsService {
  /**
   * Get child analytics summary
   */
  async getChildAnalytics(childId, timeframe = 'week') {
    try {
      const days = timeframe === 'week' ? 7 : 30;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const [
        mealStats,
        videoStats,
        quizStats,
        rewardStats,
      ] = await Promise.all([
        this.getMealStatistics(childId, startDate),
        this.getVideoStatistics(childId, startDate),
        this.getQuizStatistics(childId, startDate),
        this.getRewardStatistics(childId),
      ]);

      return {
        timeframe,
        days,
        startDate,
        meals: mealStats,
        videos: videoStats,
        quizzes: quizStats,
        rewards: rewardStats,
        generatedAt: new Date(),
      };
    } catch (error) {
      console.error('Error getting child analytics:', error);
      throw error;
    }
  }

  /**
   * Get meal statistics
   */
  async getMealStatistics(childId, startDate) {
    try {
      const meals = await Meal.find({
        child: childId,
        dateTime: { $gte: startDate },
      }).populate('foodsServed.food');

      const totalMeals = meals.length;
      
      // Food group distribution
      const foodGroupCounts = {};
      let totalFoodsServed = 0;

      meals.forEach(meal => {
        meal.foodsServed.forEach(item => {
          const foodGroup = item.food?.foodGroup || 'unknown';
          foodGroupCounts[foodGroup] = (foodGroupCounts[foodGroup] || 0) + 1;
          totalFoodsServed++;
        });
      });

      // Calculate percentages
      const foodGroupDistribution = Object.keys(foodGroupCounts).map(group => ({
        group,
        count: foodGroupCounts[group],
        percentage: ((foodGroupCounts[group] / totalFoodsServed) * 100).toFixed(1),
      }));

      // Meal type distribution
      const mealTypeCounts = meals.reduce((acc, meal) => {
        acc[meal.mealType] = (acc[meal.mealType] || 0) + 1;
        return acc;
      }, {});

      // Average consumption level
      let totalConsumption = 0;
      let consumptionCount = 0;
      const consumptionLevels = { none: 0, tasted: 1, some: 2, most: 3, all: 4 };

      meals.forEach(meal => {
        meal.foodsServed.forEach(item => {
          if (item.consumptionLevel) {
            totalConsumption += consumptionLevels[item.consumptionLevel] || 0;
            consumptionCount++;
          }
        });
      });

      const avgConsumption = consumptionCount > 0 
        ? (totalConsumption / consumptionCount).toFixed(2)
        : 0;

      return {
        totalMeals,
        totalFoodsServed,
        foodGroupDistribution,
        mealTypeCounts,
        averageConsumption: avgConsumption,
        acceptanceRate: ((avgConsumption / 4) * 100).toFixed(1),
      };
    } catch (error) {
      console.error('Error getting meal statistics:', error);
      throw error;
    }
  }

  /**
   * Get video statistics
   */
  async getVideoStatistics(childId, startDate) {
    try {
      const watchHistory = await WatchHistory.find({
        child: childId,
        createdAt: { $gte: startDate },
      }).populate('video');

      const totalWatched = watchHistory.length;
      const completed = watchHistory.filter(w => w.completed).length;
      const totalDuration = watchHistory.reduce((sum, w) => sum + (w.watchDuration || 0), 0);
      
      // Video categories
      const categories = {};
      watchHistory.forEach(watch => {
        if (watch.video && watch.video.foodTags) {
          Object.keys(watch.video.foodTags).forEach(tag => {
            categories[tag] = (categories[tag] || 0) + 1;
          });
        }
      });

      return {
        totalWatched,
        completed,
        completionRate: totalWatched > 0 ? ((completed / totalWatched) * 100).toFixed(1) : 0,
        totalDuration: Math.round(totalDuration / 60), // in minutes
        categories,
      };
    } catch (error) {
      console.error('Error getting video statistics:', error);
      throw error;
    }
  }

  /**
   * Get quiz statistics
   */
  async getQuizStatistics(childId, startDate) {
    try {
      const quizResults = await QuizResult.find({
        child: childId,
        createdAt: { $gte: startDate },
      });

      const totalQuizzes = quizResults.length;
      const totalScore = quizResults.reduce((sum, r) => sum + r.percentage, 0);
      const avgScore = totalQuizzes > 0 ? (totalScore / totalQuizzes).toFixed(1) : 0;
      const perfectScores = quizResults.filter(r => r.percentage === 100).length;
      const totalStickersEarned = quizResults.reduce((sum, r) => sum + (r.stickersEarned || 0), 0);

      return {
        totalQuizzes,
        averageScore: avgScore,
        perfectScores,
        totalStickersEarned,
      };
    } catch (error) {
      console.error('Error getting quiz statistics:', error);
      throw error;
    }
  }

  /**
   * Get reward statistics
   */
  async getRewardStatistics(childId) {
    try {
      const child = await Child.findById(childId);
      
      if (!child) {
        return {
          totalStickers: 0,
          badges: [],
          badgeCount: 0,
        };
      }

      return {
        totalStickers: child.rewards?.totalStickers || 0,
        badges: child.rewards?.badges || [],
        badgeCount: child.rewards?.badges?.length || 0,
      };
    } catch (error) {
      console.error('Error getting reward statistics:', error);
      throw error;
    }
  }

  /**
   * Get parent dashboard analytics
   */
  async getParentDashboard(userId) {
    try {
      const children = await Child.find({ parent: userId });
      
      const childrenStats = await Promise.all(
        children.map(async (child) => {
          const analytics = await this.getChildAnalytics(child._id, 'week');
          return {
            childId: child._id,
            childName: child.name,
            age: child.age,
            ...analytics,
          };
        })
      );

      // Aggregate stats across all children
      const aggregateStats = {
        totalChildren: children.length,
        totalMeals: childrenStats.reduce((sum, c) => sum + c.meals.totalMeals, 0),
        totalVideos: childrenStats.reduce((sum, c) => sum + c.videos.totalWatched, 0),
        totalQuizzes: childrenStats.reduce((sum, c) => sum + c.quizzes.totalQuizzes, 0),
        totalStickers: childrenStats.reduce((sum, c) => sum + c.rewards.totalStickers, 0),
      };

      return {
        aggregateStats,
        childrenStats,
        generatedAt: new Date(),
      };
    } catch (error) {
      console.error('Error getting parent dashboard:', error);
      throw error;
    }
  }

  /**
   * Get food variety score
   */
  async getFoodVariety(childId, days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const meals = await Meal.find({
        child: childId,
        dateTime: { $gte: startDate },
      }).populate('foodsServed.food');

      const uniqueFoods = new Set();
      const foodGroups = new Set();

      meals.forEach(meal => {
        meal.foodsServed.forEach(item => {
          if (item.food) {
            uniqueFoods.add(item.food.name);
            foodGroups.add(item.food.foodGroup);
          }
        });
      });

      // Calculate variety score (0-100)
      const foodVarietyScore = Math.min(uniqueFoods.size * 5, 60);
      const groupVarietyScore = foodGroups.size * 6.67;
      const totalScore = foodVarietyScore + groupVarietyScore;

      return {
        uniqueFoods: uniqueFoods.size,
        foodGroupsCovered: foodGroups.size,
        varietyScore: Math.round(totalScore),
        rating: this.getRating(totalScore),
      };
    } catch (error) {
      console.error('Error calculating food variety:', error);
      throw error;
    }
  }

  /**
   * Get engagement metrics
   */
  async getEngagementMetrics(childId, days = 7) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const [meals, videos, quizzes] = await Promise.all([
        Meal.countDocuments({
          child: childId,
          dateTime: { $gte: startDate },
        }),
        WatchHistory.countDocuments({
          child: childId,
          createdAt: { $gte: startDate },
        }),
        QuizResult.countDocuments({
          child: childId,
          createdAt: { $gte: startDate },
        }),
      ]);

      const activeDays = await this.getActiveDays(childId, startDate);
      const consistency = (activeDays / days) * 100;

      return {
        days,
        meals,
        videos,
        quizzes,
        activeDays,
        consistencyScore: Math.round(consistency),
        rating: this.getRating(consistency),
      };
    } catch (error) {
      console.error('Error getting engagement metrics:', error);
      throw error;
    }
  }

  /**
   * Get active days count
   */
  async getActiveDays(childId, startDate) {
    try {
      const meals = await Meal.find({
        child: childId,
        dateTime: { $gte: startDate },
      }).select('dateTime');

      const uniqueDays = new Set(
        meals.map(meal => meal.dateTime.toISOString().split('T')[0])
      );

      return uniqueDays.size;
    } catch (error) {
      console.error('Error getting active days:', error);
      throw error;
    }
  }

  /**
   * Get consumption trends
   */
  async getConsumptionTrends(childId, days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const meals = await Meal.find({
        child: childId,
        dateTime: { $gte: startDate },
      }).sort({ dateTime: 1 });

      const dailyData = {};
      const consumptionLevels = { none: 0, tasted: 1, some: 2, most: 3, all: 4 };

      meals.forEach(meal => {
        const date = meal.dateTime.toISOString().split('T')[0];
        if (!dailyData[date]) {
          dailyData[date] = { total: 0, count: 0 };
        }

        meal.foodsServed.forEach(item => {
          if (item.consumptionLevel) {
            dailyData[date].total += consumptionLevels[item.consumptionLevel] || 0;
            dailyData[date].count++;
          }
        });
      });

      // Calculate daily averages
      const trends = Object.keys(dailyData).map(date => ({
        date,
        averageConsumption: dailyData[date].count > 0
          ? (dailyData[date].total / dailyData[date].count).toFixed(2)
          : 0,
      }));

      return trends;
    } catch (error) {
      console.error('Error getting consumption trends:', error);
      throw error;
    }
  }

  /**
   * Get learning progress
   */
  async getLearningProgress(childId) {
    try {
      const [totalVideos, watchedVideos, totalQuizzes, badges] = await Promise.all([
        Video.countDocuments(),
        WatchHistory.distinct('video', { child: childId, completed: true }),
        QuizResult.countDocuments({ child: childId }),
        Child.findById(childId).select('rewards.badges'),
      ]);

      const watchedPercentage = totalVideos > 0
        ? ((watchedVideos.length / totalVideos) * 100).toFixed(1)
        : 0;

      return {
        totalVideosAvailable: totalVideos,
        videosWatched: watchedVideos.length,
        watchedPercentage,
        quizzesCompleted: totalQuizzes,
        badgesEarned: badges?.rewards?.badges?.length || 0,
      };
    } catch (error) {
      console.error('Error getting learning progress:', error);
      throw error;
    }
  }

  /**
   * Helper: Get rating from score
   */
  getRating(score) {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  }

  /**
   * Export analytics data (for reports)
   */
  async exportAnalytics(childId, format = 'json') {
    try {
      const analytics = await this.getChildAnalytics(childId, 'month');
      const variety = await this.getFoodVariety(childId, 30);
      const engagement = await this.getEngagementMetrics(childId, 30);
      const learning = await this.getLearningProgress(childId);
      const trends = await this.getConsumptionTrends(childId, 30);

      const exportData = {
        child: await Child.findById(childId).select('name age gender'),
        analytics,
        variety,
        engagement,
        learning,
        trends,
        exportedAt: new Date(),
      };

      return exportData;
    } catch (error) {
      console.error('Error exporting analytics:', error);
      throw error;
    }
  }
}

module.exports = new AnalyticsService();