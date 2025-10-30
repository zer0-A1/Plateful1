const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema({
  childId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: true
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  mealType: {
    type: String,
    required: true,
    enum: ['breakfast', 'lunch', 'dinner', 'snack']
  },
  mealDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  
  // Foods logged
  foodsServed: [{
    foodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food',
      required: true
    },
    foodGroup: {
      type: String,
      required: true,
      enum: ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats']
    },
    portionSize: {
      type: Number,
      required: true
    },
    portionUnit: {
      type: String,
      required: true
    }
  }],
  
  // Smart plate data (optional - if hardware is available)
  plateData: {
    hasPlateData: {
      type: Boolean,
      default: false
    },
    sections: [{
      sectionId: String,
      foodGroup: String,
      initialWeight: Number,
      finalWeight: Number,
      weightChanges: [{
        timestamp: Date,
        weight: Number,
        isTemporary: Boolean
      }]
    }]
  },
  
  // Consumption calculation
  consumption: {
    protein: {
      served: { type: Number, default: 0 },
      consumed: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 }
    },
    carbs: {
      served: { type: Number, default: 0 },
      consumed: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 }
    },
    fruit: {
      served: { type: Number, default: 0 },
      consumed: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 }
    },
    dairy: {
      served: { type: Number, default: 0 },
      consumed: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 }
    },
    vegetables: {
      served: { type: Number, default: 0 },
      consumed: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 }
    },
    fats: {
      served: { type: Number, default: 0 },
      consumed: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 }
    }
  },
  
  // Meal status
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'abandoned'],
    default: 'in-progress'
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  duration: Number, // in minutes
  
  // Associated learning activity
  triggeredVideos: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video'
  }]
}, {
  timestamps: true
});

// Indexes for performance
mealSchema.index({ childId: 1 });
mealSchema.index({ mealDate: -1 });
mealSchema.index({ status: 1 });
mealSchema.index({ childId: 1, mealDate: -1 }); // Compound index

// Method to calculate consumption percentages
mealSchema.methods.calculateConsumption = function() {
  const foodGroups = ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats'];
  
  foodGroups.forEach(group => {
    if (this.consumption[group].served > 0) {
      this.consumption[group].percentage = Math.round(
        (this.consumption[group].consumed / this.consumption[group].served) * 100
      );
    }
  });
};

// Method to complete meal
mealSchema.methods.completeMeal = async function() {
  this.status = 'completed';
  this.endTime = new Date();
  this.duration = Math.round((this.endTime - this.startTime) / 60000); // minutes
  await this.save();
};

module.exports = mongoose.model('Meal', mealSchema);
