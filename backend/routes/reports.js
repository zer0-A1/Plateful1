const express = require('express');
const router = express.Router();
const { Meal, WatchHistory, QuizResult, Child, MacroTarget } = require('../models');
const { protect, verifyChildAccess } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/reports/child/:childId
// @desc    Get comprehensive report for a child
// @access  Private (Parent)
router.get('/child/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const childId = req.params.childId;
    
    // Default to last 30 days if no dates provided
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    // Get child details
    const child = await Child.findById(childId);
    
    // Get meal data
    const meals = await Meal.find({
      childId,
      mealDate: { $gte: start, $lte: end },
      status: 'completed'
    });
    
    // Get learning data
    const videosWatched = await WatchHistory.countDocuments({
      childId,
      createdAt: { $gte: start, $lte: end }
    });
    
    const quizResults = await QuizResult.find({
      childId,
      createdAt: { $gte: start, $lte: end }
    });
    
    // Calculate consumption statistics
    const consumptionStats = calculateConsumptionStats(meals);
    
    // Calculate learning statistics
    const learningStats = {
      videosWatched,
      quizzesCompleted: quizResults.length,
      averageQuizScore: quizResults.length > 0 
        ? Math.round(quizResults.reduce((sum, r) => sum + r.percentage, 0) / quizResults.length)
        : 0,
      totalStickersEarned: quizResults.reduce((sum, r) => sum + r.stickersEarned, 0),
      totalBadgesEarned: quizResults.reduce((sum, r) => sum + r.badgesEarned.length, 0)
    };
    
    // Get macro targets for child's age
    const macroTarget = await MacroTarget.findForAge(child.ageInMonths);
    
    res.status(200).json({
      success: true,
      data: {
        child: {
          id: child._id,
          name: child.name,
          age: child.age
        },
        period: {
          start,
          end
        },
        consumption: consumptionStats,
        learning: learningStats,
        targets: macroTarget,
        totalMeals: meals.length
      }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/reports/consumption/:childId
// @desc    Get detailed consumption report
// @access  Private (Parent)
router.get('/consumption/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;
    const childId = req.params.childId;
    
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const meals = await Meal.find({
      childId,
      mealDate: { $gte: start, $lte: end },
      status: 'completed'
    }).sort('mealDate');
    
    // Calculate consumption by food group
    const consumptionByGroup = calculateConsumptionByFoodGroup(meals);
    
    // Calculate daily trends
    const dailyTrends = calculateDailyTrends(meals);
    
    // Get child's age for macro targets
    const child = await Child.findById(childId);
    const macroTarget = await MacroTarget.findForAge(child.ageInMonths);
    
    // Compare to targets
    const comparison = compareToTargets(consumptionByGroup, macroTarget);
    
    res.status(200).json({
      success: true,
      data: {
        consumptionByGroup,
        dailyTrends,
        targets: macroTarget,
        comparison,
        totalMeals: meals.length
      }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/reports/learning/:childId
// @desc    Get detailed learning progress report
// @access  Private (Parent)
router.get('/learning/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const childId = req.params.childId;
    
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    // Get watch history
    const watchHistory = await WatchHistory.find({
      childId,
      createdAt: { $gte: start, $lte: end }
    }).populate('videoId');
    
    // Get quiz results
    const quizResults = await QuizResult.find({
      childId,
      createdAt: { $gte: start, $lte: end }
    }).populate('videoId');
    
    // Calculate engagement metrics
    const engagement = {
      totalVideosWatched: watchHistory.length,
      completedVideos: watchHistory.filter(w => w.isCompleted).length,
      averageCompletionRate: watchHistory.length > 0
        ? Math.round(watchHistory.reduce((sum, w) => sum + w.completionPercentage, 0) / watchHistory.length)
        : 0,
      totalWatchTime: Math.round(watchHistory.reduce((sum, w) => sum + w.duration, 0) / 60) // in minutes
    };
    
    // Calculate quiz performance
    const quizPerformance = {
      totalQuizzes: quizResults.length,
      averageScore: quizResults.length > 0
        ? Math.round(quizResults.reduce((sum, r) => sum + r.percentage, 0) / quizResults.length)
        : 0,
      passedQuizzes: quizResults.filter(r => r.passed).length,
      totalStickers: quizResults.reduce((sum, r) => sum + r.stickersEarned, 0),
      uniqueBadges: [...new Set(quizResults.flatMap(r => r.badgesEarned.map(b => b.badgeId)))].length
    };
    
    res.status(200).json({
      success: true,
      data: {
        engagement,
        quizPerformance,
        recentActivity: {
          videos: watchHistory.slice(0, 10),
          quizzes: quizResults.slice(0, 10)
        }
      }
    });
    
  } catch (error) {
    next(error);
  }
});

// Helper functions
function calculateConsumptionStats(meals) {
  const foodGroups = ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats'];
  const stats = {};
  
  foodGroups.forEach(group => {
    const totalServed = meals.reduce((sum, m) => sum + (m.consumption[group]?.served || 0), 0);
    const totalConsumed = meals.reduce((sum, m) => sum + (m.consumption[group]?.consumed || 0), 0);
    
    stats[group] = {
      served: Math.round(totalServed),
      consumed: Math.round(totalConsumed),
      percentage: totalServed > 0 ? Math.round((totalConsumed / totalServed) * 100) : 0
    };
  });
  
  return stats;
}

function calculateConsumptionByFoodGroup(meals) {
  return calculateConsumptionStats(meals);
}

function calculateDailyTrends(meals) {
  const dailyData = {};
  
  meals.forEach(meal => {
    const date = meal.mealDate.toISOString().split('T')[0];
    if (!dailyData[date]) {
      dailyData[date] = {
        date,
        meals: 0,
        consumption: {
          protein: 0,
          carbs: 0,
          fruit: 0,
          dairy: 0,
          vegetables: 0,
          fats: 0
        }
      };
    }
    
    dailyData[date].meals++;
    
    Object.keys(meal.consumption).forEach(group => {
      dailyData[date].consumption[group] += meal.consumption[group].consumed || 0;
    });
  });
  
  return Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date));
}

function compareToTargets(consumption, macroTarget) {
  if (!macroTarget) return null;
  
  const comparison = {};
  const foodGroups = ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats'];
  
  foodGroups.forEach(group => {
    const consumed = consumption[group]?.percentage || 0;
    const target = macroTarget.macroPercentages[group]?.target || 0;
    const min = macroTarget.macroPercentages[group]?.min || 0;
    const max = macroTarget.macroPercentages[group]?.max || 0;
    
    comparison[group] = {
      consumed,
      target,
      min,
      max,
      status: consumed < min ? 'low' : consumed > max ? 'high' : 'good',
      difference: consumed - target
    };
  });
  
  return comparison;
}

module.exports = router;
