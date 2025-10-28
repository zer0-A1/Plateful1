const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Food name is required'],
    trim: true
  },
  foodGroup: {
    type: String,
    required: true,
    enum: ['protein', 'carbs', 'fruit', 'dairy', 'vegetables', 'fats']
  },
  foodSubname: {
    type: String,
    trim: true
  },
  
  // Visual assets
  icon: {
    type: String,
    required: [true, 'Food icon is required']
  },
  image: {
    type: String
  },
  
  // Nutrition data
  nutrition: {
    servingSize: {
      type: Number,
      required: true
    },
    servingUnit: {
      type: String,
      required: true,
      enum: ['oz', 'g', 'cup', 'tbsp', 'piece']
    },
    macros: {
      protein: {
        type: Number,
        required: true,
        min: 0
      },
      carbs: {
        type: Number,
        required: true,
        min: 0
      },
      fat: {
        type: Number,
        required: true,
        min: 0
      },
      calories: {
        type: Number,
        required: true,
        min: 0
      }
    }
  },
  
  // For recommendations and filtering
  tags: [String],
  allergens: [String],
  
  // Content relationships
  relatedVideos: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video'
  }],
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for performance
foodSchema.index({ foodGroup: 1 });
foodSchema.index({ name: 'text' }); // Text search
foodSchema.index({ tags: 1 });
foodSchema.index({ isActive: 1 });

// Compound index for common queries
foodSchema.index({ foodGroup: 1, isActive: 1 });

// Method to calculate macros for a given portion
foodSchema.methods.calculateMacros = function(portionSize, portionUnit) {
  // Convert portion to serving size ratio
  let ratio = portionSize / this.nutrition.servingSize;
  
  // Adjust if units are different (simplified conversion)
  if (portionUnit !== this.nutrition.servingUnit) {
    // Add unit conversion logic here if needed
  }
  
  return {
    protein: this.nutrition.macros.protein * ratio,
    carbs: this.nutrition.macros.carbs * ratio,
    fat: this.nutrition.macros.fat * ratio,
    calories: this.nutrition.macros.calories * ratio
  };
};

module.exports = mongoose.model('Food', foodSchema);
