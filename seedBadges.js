/**
 * Badge and Reward Seed Data
 * Gamification rewards for child achievements
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Badge data structure (stored in child's rewards)
const badgesData = [
  // MEAL LOGGING BADGES
  {
    name: 'First Meal',
    description: 'Logged your very first meal!',
    icon: '🍽️',
    category: 'meals',
    requirement: { meals: 1 },
    rarity: 'common',
  },
  {
    name: '5 Meals Strong',
    description: 'Logged 5 meals',
    icon: '⭐',
    category: 'meals',
    requirement: { meals: 5 },
    rarity: 'common',
  },
  {
    name: '10 Meals Champion',
    description: 'Logged 10 meals',
    icon: '🏆',
    category: 'meals',
    requirement: { meals: 10 },
    rarity: 'uncommon',
  },
  {
    name: '25 Meals Master',
    description: 'Logged 25 meals',
    icon: '👑',
    category: 'meals',
    requirement: { meals: 25 },
    rarity: 'rare',
  },
  {
    name: '50 Meals Legend',
    description: 'Logged 50 meals',
    icon: '🌟',
    category: 'meals',
    requirement: { meals: 50 },
    rarity: 'rare',
  },
  {
    name: '100 Meals Hero',
    description: 'Logged 100 meals - Amazing!',
    icon: '💎',
    category: 'meals',
    requirement: { meals: 100 },
    rarity: 'epic',
  },

  // VIDEO WATCHING BADGES
  {
    name: 'First Video',
    description: 'Watched your first video!',
    icon: '🎥',
    category: 'videos',
    requirement: { videos: 1 },
    rarity: 'common',
  },
  {
    name: 'Movie Buff',
    description: 'Watched 10 videos',
    icon: '🍿',
    category: 'videos',
    requirement: { videos: 10 },
    rarity: 'uncommon',
  },
  {
    name: 'Learning Star',
    description: 'Watched 25 videos',
    icon: '⭐',
    category: 'videos',
    requirement: { videos: 25 },
    rarity: 'rare',
  },
  {
    name: 'Knowledge Master',
    description: 'Watched 50 videos',
    icon: '📚',
    category: 'videos',
    requirement: { videos: 50 },
    rarity: 'epic',
  },

  // QUIZ BADGES
  {
    name: 'Quiz Starter',
    description: 'Completed your first quiz!',
    icon: '🎮',
    category: 'quizzes',
    requirement: { quizzes: 1 },
    rarity: 'common',
  },
  {
    name: 'Smart Cookie',
    description: 'Completed 5 quizzes',
    icon: '🍪',
    category: 'quizzes',
    requirement: { quizzes: 5 },
    rarity: 'uncommon',
  },
  {
    name: 'Quiz Whiz',
    description: 'Completed 10 quizzes',
    icon: '🧠',
    category: 'quizzes',
    requirement: { quizzes: 10 },
    rarity: 'rare',
  },
  {
    name: 'Perfect Score',
    description: 'Got 100% on a quiz!',
    icon: '💯',
    category: 'quizzes',
    requirement: { perfectScore: 1 },
    rarity: 'rare',
  },
  {
    name: 'Genius',
    description: 'Got 100% on 5 quizzes',
    icon: '🎓',
    category: 'quizzes',
    requirement: { perfectScore: 5 },
    rarity: 'epic',
  },

  // FOOD GROUP BADGES
  {
    name: 'Protein Power',
    description: 'Tried 10 different proteins',
    icon: '🍗',
    category: 'food-groups',
    requirement: { uniqueProteins: 10 },
    rarity: 'uncommon',
  },
  {
    name: 'Veggie Lover',
    description: 'Tried 10 different vegetables',
    icon: '🥦',
    category: 'food-groups',
    requirement: { uniqueVegetables: 10 },
    rarity: 'uncommon',
  },
  {
    name: 'Fruit Fan',
    description: 'Tried 10 different fruits',
    icon: '🍎',
    category: 'food-groups',
    requirement: { uniqueFruits: 10 },
    rarity: 'uncommon',
  },
  {
    name: 'Carb Champion',
    description: 'Tried 10 different carbs',
    icon: '🍞',
    category: 'food-groups',
    requirement: { uniqueCarbs: 10 },
    rarity: 'uncommon',
  },
  {
    name: 'Dairy Devotee',
    description: 'Tried 5 different dairy products',
    icon: '🥛',
    category: 'food-groups',
    requirement: { uniqueDairy: 5 },
    rarity: 'uncommon',
  },
  {
    name: 'Rainbow Eater',
    description: 'Tried foods from all food groups',
    icon: '🌈',
    category: 'food-groups',
    requirement: { allFoodGroups: true },
    rarity: 'rare',
  },

  // VARIETY BADGES
  {
    name: 'Adventurous Eater',
    description: 'Tried 20 different foods',
    icon: '🗺️',
    category: 'variety',
    requirement: { uniqueFoods: 20 },
    rarity: 'rare',
  },
  {
    name: 'Food Explorer',
    description: 'Tried 50 different foods',
    icon: '🧭',
    category: 'variety',
    requirement: { uniqueFoods: 50 },
    rarity: 'epic',
  },
  {
    name: 'Culinary Hero',
    description: 'Tried 100 different foods!',
    icon: '🦸',
    category: 'variety',
    requirement: { uniqueFoods: 100 },
    rarity: 'legendary',
  },

  // STREAK BADGES
  {
    name: '3 Day Streak',
    description: 'Logged meals 3 days in a row',
    icon: '🔥',
    category: 'streaks',
    requirement: { dayStreak: 3 },
    rarity: 'uncommon',
  },
  {
    name: 'Week Warrior',
    description: 'Logged meals 7 days in a row',
    icon: '💪',
    category: 'streaks',
    requirement: { dayStreak: 7 },
    rarity: 'rare',
  },
  {
    name: 'Month Master',
    description: 'Logged meals 30 days in a row',
    icon: '📅',
    category: 'streaks',
    requirement: { dayStreak: 30 },
    rarity: 'epic',
  },

  // SPECIAL BADGES
  {
    name: 'Early Bird',
    description: 'Logged breakfast 5 times',
    icon: '🌅',
    category: 'special',
    requirement: { breakfasts: 5 },
    rarity: 'common',
  },
  {
    name: 'Snack Star',
    description: 'Logged 10 healthy snacks',
    icon: '⭐',
    category: 'special',
    requirement: { snacks: 10 },
    rarity: 'uncommon',
  },
  {
    name: 'Dinner Hero',
    description: 'Logged dinner 5 times',
    icon: '🌙',
    category: 'special',
    requirement: { dinners: 5 },
    rarity: 'common',
  },
  {
    name: 'Trying New Things',
    description: 'Tried a new food you never had before',
    icon: '🎉',
    category: 'special',
    requirement: { triedNew: 1 },
    rarity: 'uncommon',
  },
  {
    name: 'Clean Plate Club',
    description: 'Finished all your food 10 times',
    icon: '🍽️',
    category: 'special',
    requirement: { cleanPlates: 10 },
    rarity: 'rare',
  },
];

// Sticker types and their meanings
const stickerTypes = [
  {
    name: 'Gold Star',
    emoji: '⭐',
    description: 'Great job!',
    earnCondition: 'Completing any quiz',
  },
  {
    name: 'Happy Face',
    emoji: '😊',
    description: 'You made me smile!',
    earnCondition: 'Trying a new food',
  },
  {
    name: 'Trophy',
    emoji: '🏆',
    description: 'You are a winner!',
    earnCondition: 'Earning a badge',
  },
  {
    name: 'Heart',
    emoji: '❤️',
    description: 'We love your effort!',
    earnCondition: 'Consistent logging',
  },
  {
    name: 'Rainbow',
    emoji: '🌈',
    description: 'Eating colorful foods!',
    earnCondition: 'Eating from multiple food groups',
  },
  {
    name: 'Rocket',
    emoji: '🚀',
    description: 'You are going places!',
    earnCondition: 'Watching educational videos',
  },
  {
    name: 'Diamond',
    emoji: '💎',
    description: 'You are precious!',
    earnCondition: 'Major milestone',
  },
  {
    name: 'Crown',
    emoji: '👑',
    description: 'You are royalty!',
    earnCondition: 'Epic achievement',
  },
  {
    name: 'Fire',
    emoji: '🔥',
    description: 'You are on fire!',
    earnCondition: 'Maintaining streaks',
  },
  {
    name: 'Sparkles',
    emoji: '✨',
    description: 'You shine bright!',
    earnCondition: 'Perfect quiz scores',
  },
];

// Reward tiers
const rewardTiers = [
  {
    tier: 'Bronze',
    stickersRequired: 10,
    benefits: ['Bronze badge', 'New sticker unlocked'],
  },
  {
    tier: 'Silver',
    stickersRequired: 25,
    benefits: ['Silver badge', '2 new stickers unlocked'],
  },
  {
    tier: 'Gold',
    stickersRequired: 50,
    benefits: ['Gold badge', '3 new stickers unlocked'],
  },
  {
    tier: 'Platinum',
    stickersRequired: 100,
    benefits: ['Platinum badge', '5 new stickers unlocked'],
  },
  {
    tier: 'Diamond',
    stickersRequired: 200,
    benefits: ['Diamond badge', 'All stickers unlocked', 'Special certificate'],
  },
];

// Achievement messages
const achievementMessages = {
  firstMeal: [
    "Great job logging your first meal! 🎉",
    "You're off to a fantastic start! 🌟",
    "What an achievement! Keep it up! 💪",
  ],
  firstVideo: [
    "You watched your first video! 🎥",
    "Learning looks good on you! 📚",
    "What a smart cookie! 🍪",
  ],
  firstQuiz: [
    "You completed your first quiz! 🎮",
    "You're a quiz superstar! ⭐",
    "Wow, you're so smart! 🧠",
  ],
  badge: [
    "New badge unlocked! 🏅",
    "You earned a badge! Awesome! 🎖️",
    "Badge achievement! You rock! 🪨",
  ],
  perfectScore: [
    "Perfect score! You're a genius! 💯",
    "100%! Outstanding! 🌟",
    "Wow! All answers correct! 🎯",
  ],
};

console.log(`Badge data prepared: ${badgesData.length} badges`);
console.log(`Sticker types: ${stickerTypes.length} types`);
console.log(`Reward tiers: ${rewardTiers.length} tiers`);

// This data is used directly in the Child model, not a separate collection
// But we'll create a seed function for consistency

async function seedBadgesAndRewards() {
  try {
    console.log('✅ Badge and reward system ready');
    console.log(`   ${badgesData.length} badges available`);
    console.log(`   ${stickerTypes.length} sticker types`);
    console.log(`   ${rewardTiers.length} reward tiers`);
    console.log('\nBadges by category:');
    
    const categories = {};
    badgesData.forEach(badge => {
      categories[badge.category] = (categories[badge.category] || 0) + 1;
    });
    
    Object.keys(categories).forEach(cat => {
      console.log(`   ${cat}: ${categories[cat]} badges`);
    });
    
    return {
      badges: badgesData,
      stickers: stickerTypes,
      tiers: rewardTiers,
      messages: achievementMessages,
    };
  } catch (error) {
    console.error('Error in badge/reward setup:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  seedBadgesAndRewards()
    .then(() => {
      console.log('\n✅ Badge and reward system documentation complete!');
      process.exit(0);
    })
    .catch(error => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = {
  seedBadgesAndRewards,
  badgesData,
  stickerTypes,
  rewardTiers,
  achievementMessages,
};