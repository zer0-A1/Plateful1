const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Video title is required'],
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  videoUrl: {
    type: String,
    required: [true, 'Video URL is required']
  },
  thumbnailUrl: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in seconds
    required: true
  },
  
  // Food category tags for automatic triggering
  foodTags: {
    protein: [String],
    carbs: [String],
    fruit: [String],
    dairy: [String],
    vegetables: [String],
    fats: [String]
  },
  
  // Age appropriateness
  ageRange: {
    min: {
      type: Number, // minimum age in months
      required: true
    },
    max: {
      type: Number, // maximum age in months
      required: true
    }
  },
  
  // Associated quiz
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz'
  },
  
  // Metadata
  views: {
    type: Number,
    default: 0
  },
  averageCompletionRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
videoSchema.index({ 'foodTags.protein': 1 });
videoSchema.index({ 'foodTags.carbs': 1 });
videoSchema.index({ 'foodTags.fruit': 1 });
videoSchema.index({ 'foodTags.dairy': 1 });
videoSchema.index({ 'foodTags.vegetables': 1 });
videoSchema.index({ 'foodTags.fats': 1 });
videoSchema.index({ 'ageRange.min': 1, 'ageRange.max': 1 });
videoSchema.index({ isActive: 1 });

// Method to check if video is appropriate for child's age
videoSchema.methods.isAppropriateForAge = function(ageInMonths) {
  return ageInMonths >= this.ageRange.min && ageInMonths <= this.ageRange.max;
};

// Method to increment view count
videoSchema.methods.incrementViews = async function() {
  this.views += 1;
  await this.save();
};

module.exports = mongoose.model('Video', videoSchema);
