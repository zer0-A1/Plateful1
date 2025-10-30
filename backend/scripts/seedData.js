const mongoose = require('mongoose');
const models = require('../models');
const dotenv = require('dotenv');
dotenv.config();
const MONGODB_URI = process.env.MONGODB_URI;
const { Food, Video, Quiz, MacroTarget } = models;

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Sample Foods Data
const sampleFoods = [
  // Proteins
  {
    name: 'Chicken Breast (Grilled)',
    foodGroup: 'protein',
    foodSubname: 'chicken',
    icon: 'https://cdn.platefulapp.com/icons/chicken.png',
    nutrition: {
      servingSize: 100,
      servingUnit: 'g',
      macros: { protein: 31, carbs: 0, fat: 3.6, calories: 165 }
    },
    tags: ['lean', 'poultry', 'high-protein'],
    allergens: []
  },
  {
    name: 'Ground Beef (Lean)',
    foodGroup: 'protein',
    foodSubname: 'beef',
    icon: 'https://cdn.platefulapp.com/icons/beef.png',
    nutrition: {
      servingSize: 100,
      servingUnit: 'g',
      macros: { protein: 26, carbs: 0, fat: 15, calories: 250 }
    },
    tags: ['red-meat', 'high-protein'],
    allergens: []
  },
  {
    name: 'Tofu (Firm)',
    foodGroup: 'protein',
    foodSubname: 'tofu',
    icon: 'https://cdn.platefulapp.com/icons/tofu.png',
    nutrition: {
      servingSize: 100,
      servingUnit: 'g',
      macros: { protein: 8, carbs: 2, fat: 4, calories: 70 }
    },
    tags: ['plant-based', 'vegetarian', 'soy'],
    allergens: ['soy']
  },
  
  // Vegetables
  {
    name: 'Broccoli (Steamed)',
    foodGroup: 'vegetables',
    foodSubname: 'broccoli',
    icon: 'https://cdn.platefulapp.com/icons/broccoli.png',
    nutrition: {
      servingSize: 100,
      servingUnit: 'g',
      macros: { protein: 2.8, carbs: 7, fat: 0.4, calories: 35 }
    },
    tags: ['cruciferous', 'green', 'high-fiber'],
    allergens: []
  },
  {
    name: 'Carrots (Raw)',
    foodGroup: 'vegetables',
    foodSubname: 'carrots',
    icon: 'https://cdn.platefulapp.com/icons/carrots.png',
    nutrition: {
      servingSize: 100,
      servingUnit: 'g',
      macros: { protein: 0.9, carbs: 10, fat: 0.2, calories: 41 }
    },
    tags: ['root-vegetable', 'crunchy', 'vitamin-a'],
    allergens: []
  },
  
  // Fruits
  {
    name: 'Apple (Medium)',
    foodGroup: 'fruit',
    foodSubname: 'apple',
    icon: 'https://cdn.platefulapp.com/icons/apple.png',
    nutrition: {
      servingSize: 182,
      servingUnit: 'g',
      macros: { protein: 0.5, carbs: 25, fat: 0.3, calories: 95 }
    },
    tags: ['fiber', 'sweet', 'vitamin-c'],
    allergens: []
  },
  {
    name: 'Banana (Medium)',
    foodGroup: 'fruit',
    foodSubname: 'banana',
    icon: 'https://cdn.platefulapp.com/icons/banana.png',
    nutrition: {
      servingSize: 118,
      servingUnit: 'g',
      macros: { protein: 1.3, carbs: 27, fat: 0.4, calories: 105 }
    },
    tags: ['potassium', 'sweet', 'soft'],
    allergens: []
  },
  
  // Carbs
  {
    name: 'Brown Rice (Cooked)',
    foodGroup: 'carbs',
    foodSubname: 'rice',
    icon: 'https://cdn.platefulapp.com/icons/rice.png',
    nutrition: {
      servingSize: 195,
      servingUnit: 'g',
      macros: { protein: 5, carbs: 45, fat: 2, calories: 216 }
    },
    tags: ['whole-grain', 'fiber'],
    allergens: []
  },
  {
    name: 'Whole Wheat Bread',
    foodGroup: 'carbs',
    foodSubname: 'bread',
    icon: 'https://cdn.platefulapp.com/icons/bread.png',
    nutrition: {
      servingSize: 28,
      servingUnit: 'g',
      macros: { protein: 4, carbs: 12, fat: 1, calories: 69 }
    },
    tags: ['whole-grain', 'fiber'],
    allergens: ['wheat', 'gluten']
  },
  
  // Dairy
  {
    name: 'Milk (Whole)',
    foodGroup: 'dairy',
    foodSubname: 'milk',
    icon: 'https://cdn.platefulapp.com/icons/milk.png',
    nutrition: {
      servingSize: 244,
      servingUnit: 'cup',
      macros: { protein: 8, carbs: 12, fat: 8, calories: 149 }
    },
    tags: ['calcium', 'vitamin-d'],
    allergens: ['dairy']
  },
  {
    name: 'Yogurt (Plain)',
    foodGroup: 'dairy',
    foodSubname: 'yogurt',
    icon: 'https://cdn.platefulapp.com/icons/yogurt.png',
    nutrition: {
      servingSize: 200,
      servingUnit: 'g',
      macros: { protein: 9, carbs: 11, fat: 3, calories: 100 }
    },
    tags: ['probiotics', 'calcium'],
    allergens: ['dairy']
  },
  
  // Fats
  {
    name: 'Avocado',
    foodGroup: 'fats',
    foodSubname: 'avocado',
    icon: 'https://cdn.platefulapp.com/icons/avocado.png',
    nutrition: {
      servingSize: 150,
      servingUnit: 'g',
      macros: { protein: 3, carbs: 13, fat: 22, calories: 240 }
    },
    tags: ['healthy-fat', 'fiber'],
    allergens: []
  }
];

// Sample Videos Data
const sampleVideos = [
  {
    title: 'Why We Need Protein',
    description: 'Learn about protein and how it helps your body grow strong',
    videoUrl: 'https://cdn.platefulapp.com/videos/protein-basics.mp4',
    thumbnailUrl: 'https://cdn.platefulapp.com/thumbnails/protein.jpg',
    duration: 180,
    foodTags: {
      protein: ['chicken', 'beef', 'tofu'],
      carbs: [],
      fruit: [],
      dairy: [],
      vegetables: [],
      fats: []
    },
    ageRange: { min: 36, max: 72 },
    isActive: true
  },
  {
    title: 'Vegetables Make You Strong',
    description: 'Discover how colorful vegetables give you superpowers',
    videoUrl: 'https://cdn.platefulapp.com/videos/veggie-power.mp4',
    thumbnailUrl: 'https://cdn.platefulapp.com/thumbnails/veggies.jpg',
    duration: 150,
    foodTags: {
      protein: [],
      carbs: [],
      fruit: [],
      dairy: [],
      vegetables: ['broccoli', 'carrots', 'spinach'],
      fats: []
    },
    ageRange: { min: 24, max: 72 },
    isActive: true
  },
  {
    title: 'Fruits Are Nature\'s Candy',
    description: 'Learn about delicious fruits and their benefits',
    videoUrl: 'https://cdn.platefulapp.com/videos/fruit-fun.mp4',
    thumbnailUrl: 'https://cdn.platefulapp.com/thumbnails/fruits.jpg',
    duration: 120,
    foodTags: {
      protein: [],
      carbs: [],
      fruit: ['apple', 'banana', 'orange'],
      dairy: [],
      vegetables: [],
      fats: []
    },
    ageRange: { min: 18, max: 72 },
    isActive: true
  }
];

// Sample Macro Targets Data
const sampleMacroTargets = [
  {
    ageRangeMonths: { min: 24, max: 35 },
    ageLabel: '2 years',
    macroPercentages: {
      protein: { min: 15, max: 30, target: 20 },
      carbs: { min: 20, max: 35, target: 25 },
      fruit: { min: 8, max: 15, target: 10 },
      dairy: { min: 10, max: 20, target: 15 },
      vegetables: { min: 20, max: 35, target: 25 },
      fats: { min: 3, max: 8, target: 5 }
    },
    dailyTargets: {
      protein: 30,
      carbs: 130,
      fruit: 50,
      dairy: 500,
      vegetables: 75,
      fats: 15,
      totalCalories: 1000
    }
  },
  {
    ageRangeMonths: { min: 36, max: 47 },
    ageLabel: '3 years',
    macroPercentages: {
      protein: { min: 15, max: 30, target: 20 },
      carbs: { min: 20, max: 35, target: 25 },
      fruit: { min: 8, max: 15, target: 10 },
      dairy: { min: 10, max: 20, target: 15 },
      vegetables: { min: 20, max: 35, target: 25 },
      fats: { min: 3, max: 8, target: 5 }
    },
    dailyTargets: {
      protein: 35,
      carbs: 150,
      fruit: 60,
      dairy: 500,
      vegetables: 90,
      fats: 20,
      totalCalories: 1200
    }
  },
  {
    ageRangeMonths: { min: 48, max: 72 },
    ageLabel: '4-6 years',
    macroPercentages: {
      protein: { min: 15, max: 30, target: 20 },
      carbs: { min: 20, max: 35, target: 25 },
      fruit: { min: 8, max: 15, target: 10 },
      dairy: { min: 10, max: 20, target: 15 },
      vegetables: { min: 20, max: 35, target: 25 },
      fats: { min: 3, max: 8, target: 5 }
    },
    dailyTargets: {
      protein: 45,
      carbs: 180,
      fruit: 75,
      dairy: 500,
      vegetables: 120,
      fats: 25,
      totalCalories: 1400
    }
  }
];

// Seed function
async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');
    
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Food.deleteMany({});
    await Video.deleteMany({});
    await MacroTarget.deleteMany({});
    console.log('✅ Existing data cleared\n');
    
    // Seed Foods
    console.log('🍎 Seeding foods...');
    const foods = await Food.insertMany(sampleFoods);
    console.log(`✅ ${foods.length} foods added\n`);
    
    // Seed Videos (link foods to videos)
    console.log('🎥 Seeding videos...');
    const videos = await Video.insertMany(sampleVideos);
    console.log(`✅ ${videos.length} videos added\n`);
    
    // Create sample quizzes for videos
    console.log('❓ Seeding quizzes...');
    const sampleQuizzes = [
      {
        videoId: videos[0]._id,
        title: 'Protein Knowledge Quiz',
        questions: [
          {
            questionId: 'q1',
            questionText: 'What does protein help your body do?',
            questionType: 'multiple-choice',
            options: [
              { optionId: 'a', text: 'Grow strong muscles', isCorrect: true },
              { optionId: 'b', text: 'Make you fly', isCorrect: false },
              { optionId: 'c', text: 'Turn invisible', isCorrect: false }
            ],
            points: 10,
            explanation: 'Protein helps build and repair muscles!'
          },
          {
            questionId: 'q2',
            questionText: 'Which food has protein?',
            questionType: 'multiple-choice',
            options: [
              { optionId: 'a', text: 'Chicken', isCorrect: true },
              { optionId: 'b', text: 'Water', isCorrect: false },
              { optionId: 'c', text: 'Air', isCorrect: false }
            ],
            points: 10,
            explanation: 'Chicken is full of protein!'
          }
        ],
        passingScore: 70,
        totalPoints: 20
      }
    ];
    
    const quizzes = await Quiz.insertMany(sampleQuizzes);
    console.log(`✅ ${quizzes.length} quizzes added\n`);
    
    // Update videos with quiz references
    await Video.findByIdAndUpdate(videos[0]._id, { quizId: quizzes[0]._id });
    
    // Seed Macro Targets
    console.log('📊 Seeding macro targets...');
    const macroTargets = await MacroTarget.insertMany(sampleMacroTargets);
    console.log(`✅ ${macroTargets.length} macro targets added\n`);
    
    console.log('🎉 Database seeding completed successfully!\n');
    console.log('📝 Summary:');
    console.log(`   - ${foods.length} foods`);
    console.log(`   - ${videos.length} videos`);
    console.log(`   - ${quizzes.length} quizzes`);
    console.log(`   - ${macroTargets.length} macro targets\n`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seeder
seedDatabase();
