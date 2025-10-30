const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  childId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: true
  },
  generatedAt: {
    type: Date,
    default: Date.now
  },
  
  // Analysis period
  analysisStartDate: {
    type: Date,
    required: true
  },
  analysisEndDate: {
    type: Date,
    required: true
  },
  
  // Current macro analysis
  currentMacros: {
    protein: Number,
    carbs: Number,
    fruit: Number,
    dairy: Number,
    vegetables: Number,
    fats: Number
  },
  
  // Target macros
  targetMacros: {
    protein: Number,
    carbs: Number,
    fruit: Number,
    dairy: Number,
    vegetables: Number,
    fats: Number
  },
  
  // Recommendations
  nextMeal: {
    increase: [String],
    decrease: [String],
    suggestions: [{
      foodGroup: String,
      suggestedFoods: [{
        foodId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Food'
        },
        name: String,
        reason: String,
        priority: {
          type: String,
          enum: ['low', 'medium', 'high']
        }
      }]
    }]
  },
  
  // Alerts
  alerts: [{
    severity: {
      type: String,
      enum: ['info', 'warning', 'critical']
    },
    message: String,
    suggestedAction: String
  }],
  
  // Struggles identified by ML
  struggles: [{
    type: {
      type: String,
      enum: ['ingredient', 'food-group', 'texture']
    },
    foodItem: String,
    foodGroup: String,
    confidence: {
      type: Number,
      min: 0,
      max: 1
    },
    recommendation: String
  }],
  
  // Food acceptance scores
  acceptanceScores: [{
    foodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food'
    },
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    trend: {
      type: String,
      enum: ['improving', 'declining', 'stable']
    }
  }],
  
  // ML metadata
  mlMetadata: {
    modelVersion: String,
    confidence: Number,
    processingTime: Number
  },
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
recommendationSchema.index({ childId: 1 });
recommendationSchema.index({ generatedAt: -1 });
recommendationSchema.index({ childId: 1, generatedAt: -1 });
recommendationSchema.index({ isActive: 1 });

module.exports = mongoose.model('Recommendation', recommendationSchema);
