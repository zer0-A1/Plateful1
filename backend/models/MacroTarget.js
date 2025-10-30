const mongoose = require('mongoose');

const macroTargetsSchema = new mongoose.Schema({
  ageRangeMonths: {
    min: {
      type: Number,
      required: true
    },
    max: {
      type: Number,
      required: true
    }
  },
  ageLabel: {
    type: String,
    required: true
  },
  
  // Macro percentage targets
  macroPercentages: {
    protein: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      target: { type: Number, required: true }
    },
    carbs: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      target: { type: Number, required: true }
    },
    fruit: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      target: { type: Number, required: true }
    },
    dairy: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      target: { type: Number, required: true }
    },
    vegetables: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      target: { type: Number, required: true }
    },
    fats: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      target: { type: Number, required: true }
    }
  },
  
  // Daily intake targets (in grams)
  dailyTargets: {
    protein: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fruit: { type: Number, required: true },
    dairy: { type: Number, required: true },
    vegetables: { type: Number, required: true },
    fats: { type: Number, required: true },
    totalCalories: { type: Number, required: true }
  }
}, {
  timestamps: true
});

// Indexes
macroTargetsSchema.index({ 'ageRangeMonths.min': 1, 'ageRangeMonths.max': 1 });

// Method to check if target applies to a specific age
macroTargetsSchema.methods.appliesToAge = function(ageInMonths) {
  return ageInMonths >= this.ageRangeMonths.min && 
         ageInMonths <= this.ageRangeMonths.max;
};

// Static method to find targets for a specific age
macroTargetsSchema.statics.findForAge = async function(ageInMonths) {
  return await this.findOne({
    'ageRangeMonths.min': { $lte: ageInMonths },
    'ageRangeMonths.max': { $gte: ageInMonths }
  });
};

module.exports = mongoose.model('MacroTarget', macroTargetsSchema);
