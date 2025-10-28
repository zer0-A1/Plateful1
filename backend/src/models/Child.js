const mongoose = require('mongoose');

const childSchema = new mongoose.Schema({
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Child name is required'],
    trim: true
  },
  age: {
    type: String,
    required: true,
    enum: ['3-6 mons', '7-9 mons', '10-12 mos', '13-18 mons', '19-24 mos', '2 years', '3', '4', '5', '6']
  },
  ageInMonths: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    required: true,
    enum: ['female', 'male', 'nonbinary']
  },
  ethnicity: {
    type: String,
    trim: true
  },
  profilePicture: {
    type: String,
    default: ''
  },
  
  // Baseline food experience captured during onboarding
  baselineExperience: {
    protein: [{
      foodItem: String,
      experience: {
        type: String,
        enum: ['loves', 'neutral', 'hesitant']
      }
    }],
    carbs: [{
      foodItem: String,
      experience: {
        type: String,
        enum: ['loves', 'neutral', 'hesitant']
      }
    }],
    fruit: [{
      foodItem: String,
      experience: {
        type: String,
        enum: ['loves', 'neutral', 'hesitant']
      }
    }],
    dairy: [{
      foodItem: String,
      experience: {
        type: String,
        enum: ['loves', 'neutral', 'hesitant']
      }
    }],
    vegetables: [{
      foodItem: String,
      experience: {
        type: String,
        enum: ['loves', 'neutral', 'hesitant']
      }
    }],
    fats: [{
      foodItem: String,
      experience: {
        type: String,
        enum: ['loves', 'neutral', 'hesitant']
      }
    }]
  },
  
  // Dietary restrictions and allergies
  dietaryRestrictions: {
    cultural: [String],
    religious: [String],
    allergies: [{
      foodGroup: String,
      foodItem: String,
      severity: {
        type: String,
        enum: ['mild', 'moderate', 'severe']
      }
    }]
  },
  
  // Gamification rewards
  rewards: {
    totalStickers: {
      type: Number,
      default: 0
    },
    badges: [{
      badgeId: String,
      name: String,
      earnedAt: {
        type: Date,
        default: Date.now
      }
    }],
    level: {
      type: Number,
      default: 1
    }
  },
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for performance
childSchema.index({ parentId: 1 });
childSchema.index({ ageInMonths: 1 });
childSchema.index({ createdAt: -1 });

// Virtual for calculating age group
childSchema.virtual('ageGroup').get(function() {
  if (this.ageInMonths < 12) return 'infant';
  if (this.ageInMonths < 36) return 'toddler';
  return 'preschool';
});

// Helper method to convert age string to months
childSchema.statics.ageToMonths = function(ageString) {
  const ageMap = {
    '3-6 mons': 4.5,
    '7-9 mons': 8,
    '10-12 mos': 11,
    '13-18 mons': 15.5,
    '19-24 mos': 21.5,
    '2 years': 24,
    '3': 36,
    '4': 48,
    '5': 60,
    '6': 72
  };
  return ageMap[ageString] || 0;
};

module.exports = mongoose.model('Child', childSchema);
