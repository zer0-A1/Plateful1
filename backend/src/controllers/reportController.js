const Child = require('../../models/Child');
const Meal = require('../../models/Meal');
const WatchHistory = require('../../models/WatchHistory');
const QuizResult = require('../../models/QuizResult');

/**
 * @desc    Get comprehensive child report
 * @route   GET /api/reports/child/:childId
 * @access  Private
 */
exports.getChildReport = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { days = 30 } = req.query;

    // Verify child belongs to user
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get all data in parallel
    const [meals, watchHistory, quizResults] = await Promise.all([
      Meal.find({
        childId,
        mealDate: { $gte: startDate },
        status: 'completed'
      }).populate('foodsServed.foodId'),
      WatchHistory.find({
        childId,
        createdAt: { $gte: startDate }
      }).populate('videoId'),
      QuizResult.find({
        childId,
        createdAt: { $gte: startDate }
      }).populate('quizId')
    ]);

    // Calculate nutrition statistics
    const nutritionStats = calculateNutritionStats(meals);
    
    // Calculate learning statistics
    const learningStats = calculateLearningStats(watchHistory, quizResults);
    
    // Calculate engagement statistics
    const engagementStats = calculateEngagementStats(meals, watchHistory, quizResults);

    // Generate insights
    const insights = generateInsights(child, nutritionStats, learningStats);

    res.status(200).json({
      success: true,
      report: {
        child: {
          id: child._id,
          name: child.name,
          age: child.age,
          totalStickers: child.rewards.totalStickers,
          totalBadges: child.rewards.badges.length
        },
        period: {
          days: parseInt(days),
          startDate,
          endDate: new Date()
        },
        nutrition: nutritionStats,
        learning: learningStats,
        engagement: engagementStats,
        insights
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get consumption report
 * @route   GET /api/reports/consumption/:childId
 * @access  Private
 */
exports.getConsumptionReport = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { days = 7 } = req.query;

    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const meals = await Meal.find({
      childId,
      mealDate: { $gte: startDate },
      status: 'completed'
    }).sort({ mealDate: -1 });

    // Calculate daily consumption
    const dailyConsumption = {};
    meals.forEach(meal => {
      const dateKey = meal.mealDate.toISOString().split('T')[0];
      if (!dailyConsumption[dateKey]) {
        dailyConsumption[dateKey] = {
          date: dateKey,
          meals: 0,
          macros: { protein: 0, carbs: 0, fruit: 0, dairy: 0, vegetables: 0, fats: 0 }
        };
      }
      
      dailyConsumption[dateKey].meals++;
      
      // Aggregate macros
      Object.keys(meal.consumption).forEach(macro => {
        if (meal.consumption[macro] && meal.consumption[macro].consumed) {
          dailyConsumption[dateKey].macros[macro] += meal.consumption[macro].consumed;
        }
      });
    });

    // Calculate averages
    const totalDays = Object.keys(dailyConsumption).length || 1;
    const averages = {
      protein: 0,
      carbs: 0,
      fruit: 0,
      dairy: 0,
      vegetables: 0,
      fats: 0
    };

    Object.values(dailyConsumption).forEach(day => {
      Object.keys(averages).forEach(macro => {
        averages[macro] += day.macros[macro];
      });
    });

    Object.keys(averages).forEach(macro => {
      averages[macro] = (averages[macro] / totalDays).toFixed(2);
    });

    // Get macro targets for child's age
    const MacroTarget = require('../../models/MacroTarget');
    const targets = await MacroTarget.findOne({
      ageMin: { $lte: child.ageInMonths },
      ageMax: { $gte: child.ageInMonths }
    });

    res.status(200).json({
      success: true,
      report: {
        childId,
        period: { days: parseInt(days), startDate, endDate: new Date() },
        dailyConsumption: Object.values(dailyConsumption),
        averages,
        targets: targets ? targets.targetRanges : null,
        totalMeals: meals.length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get learning progress report
 * @route   GET /api/reports/learning/:childId
 * @access  Private
 */
exports.getLearningReport = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { days = 30 } = req.query;

    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const [watchHistory, quizResults] = await Promise.all([
      WatchHistory.find({
        childId,
        createdAt: { $gte: startDate }
      }).populate('videoId'),
      QuizResult.find({
        childId,
        createdAt: { $gte: startDate }
      }).populate('videoId')
    ]);

    // Group by food group
    const foodGroupProgress = {};
    
    watchHistory.forEach(watch => {
      if (watch.videoId && watch.watchedFoodGroups) {
        watch.watchedFoodGroups.forEach(group => {
          if (!foodGroupProgress[group]) {
            foodGroupProgress[group] = {
              videosWatched: 0,
              quizzesTaken: 0,
              averageScore: 0,
              totalTime: 0
            };
          }
          foodGroupProgress[group].videosWatched++;
          foodGroupProgress[group].totalTime += watch.duration || 0;
        });
      }
    });

    quizResults.forEach(quiz => {
      if (quiz.videoId && quiz.videoId.foodTags) {
        const foodGroups = Object.keys(quiz.videoId.foodTags);
        foodGroups.forEach(group => {
          if (foodGroupProgress[group]) {
            foodGroupProgress[group].quizzesTaken++;
            foodGroupProgress[group].averageScore += quiz.percentage;
          }
        });
      }
    });

    // Calculate average scores
    Object.keys(foodGroupProgress).forEach(group => {
      if (foodGroupProgress[group].quizzesTaken > 0) {
        foodGroupProgress[group].averageScore = 
          (foodGroupProgress[group].averageScore / foodGroupProgress[group].quizzesTaken).toFixed(2);
      }
    });

    // Recent achievements
    const recentBadges = child.rewards.badges
      .sort((a, b) => new Date(b.earnedAt) - new Date(a.earnedAt))
      .slice(0, 5);

    res.status(200).json({
      success: true,
      report: {
        childId,
        period: { days: parseInt(days), startDate, endDate: new Date() },
        overview: {
          totalVideosWatched: watchHistory.length,
          completedVideos: watchHistory.filter(w => w.isCompleted).length,
          totalQuizzes: quizResults.length,
          passedQuizzes: quizResults.filter(q => q.passed).length,
          totalStickers: child.rewards.totalStickers,
          totalBadges: child.rewards.badges.length
        },
        foodGroupProgress,
        recentBadges,
        quizPerformance: {
          averageScore: quizResults.length > 0
            ? (quizResults.reduce((sum, q) => sum + q.percentage, 0) / quizResults.length).toFixed(2)
            : 0,
          bestScore: quizResults.length > 0
            ? Math.max(...quizResults.map(q => q.percentage))
            : 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get weekly summary
 * @route   GET /api/reports/weekly/:childId
 * @access  Private
 */
exports.getWeeklySummary = async (req, res, next) => {
  try {
    const { childId } = req.params;

    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Get last 7 days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const [meals, videos, quizzes] = await Promise.all([
      Meal.countDocuments({ childId, mealDate: { $gte: startDate } }),
      WatchHistory.countDocuments({ childId, createdAt: { $gte: startDate }, isCompleted: true }),
      QuizResult.countDocuments({ childId, createdAt: { $gte: startDate } })
    ]);

    // Get stickers earned this week
    const recentQuizzes = await QuizResult.find({
      childId,
      createdAt: { $gte: startDate }
    });
    const stickersThisWeek = recentQuizzes.reduce((sum, q) => sum + q.stickersEarned, 0);

    res.status(200).json({
      success: true,
      summary: {
        childName: child.name,
        weekOf: startDate.toISOString().split('T')[0],
        stats: {
          mealsLogged: meals,
          videosWatched: videos,
          quizzesCompleted: quizzes,
          stickersEarned: stickersThisWeek
        },
        message: generateWeeklySummaryMessage(meals, videos, quizzes, stickersThisWeek)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Helper functions
function calculateNutritionStats(meals) {
  if (meals.length === 0) {
    return {
      totalMeals: 0,
      averageConsumption: {},
      foodGroupDistribution: {}
    };
  }

  const totals = {
    protein: 0,
    carbs: 0,
    fruit: 0,
    dairy: 0,
    vegetables: 0,
    fats: 0
  };

  meals.forEach(meal => {
    Object.keys(totals).forEach(macro => {
      if (meal.consumption[macro]) {
        totals[macro] += meal.consumption[macro].percentage || 0;
      }
    });
  });

  const averages = {};
  Object.keys(totals).forEach(macro => {
    averages[macro] = (totals[macro] / meals.length).toFixed(2);
  });

  return {
    totalMeals: meals.length,
    averageConsumption: averages,
    mealsPerDay: (meals.length / 7).toFixed(1)
  };
}

function calculateLearningStats(watchHistory, quizResults) {
  return {
    videosWatched: watchHistory.length,
    videosCompleted: watchHistory.filter(w => w.isCompleted).length,
    totalWatchTime: watchHistory.reduce((sum, w) => sum + (w.duration || 0), 0),
    quizzesTaken: quizResults.length,
    quizzesPassed: quizResults.filter(q => q.passed).length,
    averageScore: quizResults.length > 0
      ? (quizResults.reduce((sum, q) => sum + q.percentage, 0) / quizResults.length).toFixed(2)
      : 0
  };
}

function calculateEngagementStats(meals, watchHistory, quizResults) {
  const today = new Date();
  const daysActive = new Set();

  meals.forEach(m => daysActive.add(m.mealDate.toDateString()));
  watchHistory.forEach(w => daysActive.add(new Date(w.createdAt).toDateString()));
  quizResults.forEach(q => daysActive.add(new Date(q.createdAt).toDateString()));

  return {
    daysActive: daysActive.size,
    activitiesPerDay: ((meals.length + watchHistory.length + quizResults.length) / Math.max(daysActive.size, 1)).toFixed(1),
    lastActivity: new Date(Math.max(
      ...meals.map(m => m.mealDate),
      ...watchHistory.map(w => new Date(w.createdAt)),
      ...quizResults.map(q => new Date(q.createdAt))
    ))
  };
}

function generateInsights(child, nutritionStats, learningStats) {
  const insights = [];

  // Nutrition insights
  if (nutritionStats.averageConsumption) {
    const veggieConsumption = parseFloat(nutritionStats.averageConsumption.vegetables) || 0;
    if (veggieConsumption < 20) {
      insights.push({
        type: 'nutrition',
        severity: 'warning',
        message: `${child.name}'s vegetable consumption is below recommended levels. Try introducing colorful vegetables!`,
        recommendation: 'Offer vegetables in different preparations'
      });
    }

    const proteinConsumption = parseFloat(nutritionStats.averageConsumption.protein) || 0;
    if (proteinConsumption < 20) {
      insights.push({
        type: 'nutrition',
        severity: 'info',
        message: 'Protein intake could be increased for optimal growth',
        recommendation: 'Include lean proteins like chicken or fish'
      });
    }
  }

  // Learning insights
  const avgScore = parseFloat(learningStats.averageScore) || 0;
  if (avgScore >= 80) {
    insights.push({
      type: 'learning',
      severity: 'success',
      message: `Great job! ${child.name} is doing excellent on quizzes!`,
      recommendation: 'Keep up the great work!'
    });
  }

  if (learningStats.videosWatched > 0 && learningStats.quizzesTaken === 0) {
    insights.push({
      type: 'engagement',
      severity: 'info',
      message: `${child.name} is watching videos but not taking quizzes`,
      recommendation: 'Encourage quiz participation for more stickers!'
    });
  }

  return insights;
}

function generateWeeklySummaryMessage(meals, videos, quizzes, stickers) {
  if (meals === 0 && videos === 0 && quizzes === 0) {
    return "Let's get started this week! Log some meals to begin the learning journey.";
  }

  let message = "Great week! ";
  if (meals >= 14) message += "Consistent meal logging. ";
  if (videos >= 10) message += "Lots of learning through videos. ";
  if (quizzes >= 5) message += "Excellent quiz participation. ";
  if (stickers >= 10) message += `${stickers} stickers earned!`;

  return message;
}

module.exports = exports;
