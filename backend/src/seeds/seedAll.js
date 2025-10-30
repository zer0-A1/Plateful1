/**
 * Master Seed File
 * Run all database seeds at once
 * 
 * Usage: node seeds/seedAll.js
 */

const mongoose = require('mongoose');
const { seedFoods } = require('./seedFoods');
const { seedVideos } = require('./seedVideos');
const { seedQuizzes } = require('./seedQuizes');
const { seedBadgesAndRewards } = require('./seedBadges');
const dotenv = require('dotenv');
dotenv.config();
const MONGODB_URI = process.env.MONGODB_URI;

// ANSI color codes for pretty console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`  ${title}`, 'bright');
  log('='.repeat(60), 'cyan');
}

async function seedAll() {
  try {
    logSection('🌱 PLATEFUL DATABASE SEEDING');
    
    // Connect to MongoDB
    log('\n📡 Connecting to MongoDB...', 'yellow');
    await mongoose.connect(
      MONGODB_URI || 'mongodb://localhost:27017/plateful',
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    log('✅ Connected to MongoDB', 'green');

    // Start timer
    const startTime = Date.now();

    // 1. Seed Foods
    logSection('🍎 SEEDING FOOD ITEMS');
    log('Importing 200+ food items with nutrition data...', 'yellow');
    await seedFoods();
    log('✅ Food items seeded successfully!', 'green');

    // 2. Seed Videos
    logSection('🎥 SEEDING EDUCATIONAL VIDEOS');
    log('Importing 50+ educational videos...', 'yellow');
    await seedVideos();
    log('✅ Videos seeded successfully!', 'green');

    // 3. Seed Quizzes
    logSection('🎮 SEEDING QUIZZES');
    log('Importing 50+ quizzes with questions...', 'yellow');
    await seedQuizzes();
    log('✅ Quizzes seeded successfully!', 'green');

    // 4. Setup Badges & Rewards
    logSection('🏆 SETTING UP BADGES & REWARDS');
    log('Configuring gamification system...', 'yellow');
    const rewardData = await seedBadgesAndRewards();
    log('✅ Badge and reward system configured!', 'green');

    // Calculate elapsed time
    const endTime = Date.now();
    const elapsedSeconds = ((endTime - startTime) / 1000).toFixed(2);

    // Final Summary
    logSection('✅ SEEDING COMPLETE!');
    log('\n📊 Summary:', 'bright');
    log('   • Foods: 200+ items with nutrition data', 'green');
    log('   • Videos: 50+ educational videos', 'green');
    log('   • Quizzes: 50+ quizzes with questions', 'green');
    log(`   • Badges: ${rewardData.badges.length} achievement badges`, 'green');
    log(`   • Stickers: ${rewardData.stickers.length} sticker types`, 'green');
    log(`   • Reward Tiers: ${rewardData.tiers.length} progression tiers`, 'green');
    
    log(`\n⏱️  Total time: ${elapsedSeconds}s`, 'cyan');
    log('\n🎉 Your database is ready to use!', 'bright');
    log('\n💡 Next steps:', 'yellow');
    log('   1. Start the backend server: npm start', 'reset');
    log('   2. Start the ML service: cd ml-service && python app.py', 'reset');
    log('   3. Launch the mobile app: cd mobile && npm run ios', 'reset');
    
    log('\n' + '='.repeat(60) + '\n', 'cyan');

    // Close connection
    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    log('\n❌ ERROR DURING SEEDING:', 'red');
    console.error(error);
    
    // Close connection on error
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  seedAll();
}

module.exports = { seedAll };