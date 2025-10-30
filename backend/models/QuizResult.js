const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  childId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: true
  },
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video',
    required: true
  },
  mealId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Meal'
  },
  
  // Quiz performance
  answers: [{
    questionId: String,
    selectedAnswer: mongoose.Schema.Types.Mixed,
    isCorrect: Boolean,
    pointsEarned: Number,
    timeSpent: Number
  }],
  
  // Scoring
  totalQuestions: {
    type: Number,
    required: true
  },
  correctAnswers: {
    type: Number,
    required: true
  },
  totalPoints: {
    type: Number,
    required: true
  },
  earnedPoints: {
    type: Number,
    required: true
  },
  percentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  passed: {
    type: Boolean,
    required: true
  },
  
  // Rewards
  stickersEarned: {
    type: Number,
    default: 0
  },
  badgesEarned: [{
    badgeId: String,
    name: String
  }],
  
  // Timing
  startedAt: {
    type: Date,
    required: true
  },
  completedAt: {
    type: Date,
    required: true
  },
  duration: {
    type: Number // in seconds
  }
}, {
  timestamps: true
});

// Indexes
quizResultSchema.index({ childId: 1 });
quizResultSchema.index({ quizId: 1 });
quizResultSchema.index({ videoId: 1 });
quizResultSchema.index({ createdAt: -1 });
quizResultSchema.index({ childId: 1, createdAt: -1 });

// Method to calculate stickers earned based on performance
quizResultSchema.statics.calculateStickers = function(percentage) {
  if (percentage >= 90) return 3;
  if (percentage >= 70) return 2;
  if (percentage >= 50) return 1;
  return 0;
};

// Method to determine badges earned
quizResultSchema.statics.checkBadges = function(percentage, streak) {
  const badges = [];
  
  if (percentage === 100) {
    badges.push({ badgeId: 'perfect_score', name: 'Perfect Score!' });
  }
  
  if (streak >= 5) {
    badges.push({ badgeId: 'streak_5', name: '5-Day Streak' });
  }
  
  if (streak >= 10) {
    badges.push({ badgeId: 'streak_10', name: '10-Day Streak' });
  }
  
  return badges;
};

module.exports = mongoose.model('QuizResult', quizResultSchema);
