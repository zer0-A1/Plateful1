const mongoose = require('mongoose');

const watchHistorySchema = new mongoose.Schema({
  childId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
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
  
  // Watch data
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date,
  duration: {
    type: Number, // actual watch time in seconds
    default: 0
  },
  completionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  // Context
  triggeredBy: {
    type: String,
    enum: ['meal-logging', 'content-library', 'recommendation'],
    default: 'meal-logging'
  },
  watchedFoodGroups: [String],
  
  // Completion status
  isCompleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
watchHistorySchema.index({ childId: 1 });
watchHistorySchema.index({ videoId: 1 });
watchHistorySchema.index({ createdAt: -1 });
watchHistorySchema.index({ childId: 1, videoId: 1 });

// Method to mark video as completed
watchHistorySchema.methods.markCompleted = async function() {
  this.completedAt = new Date();
  this.isCompleted = true;
  this.completionPercentage = 100;
  await this.save();
};

module.exports = mongoose.model('WatchHistory', watchHistorySchema);
