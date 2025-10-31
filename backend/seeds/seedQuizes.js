/**
 * Quiz Seed Data
 * 50+ quizzes with questions for educational videos
 */

const mongoose = require('mongoose');
const Quiz = require('../models/Quiz');
const Video = require('../models/Video');
const dotenv = require('dotenv');
dotenv.config();
const MONGODB_URI = process.env.MONGODB_URI;

// Quiz data with questions
const quizzesData = [
  // PROTEIN QUIZZES (10)
  {
    title: 'Chicken Knowledge Quiz',
    description: 'Test what you learned about chicken',
    relatedFoodGroup: 'protein',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is chicken meat?',
        options: ['Red', 'White', 'Green', 'Blue'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Chicken gives us lots of...',
        options: ['Sugar', 'Protein', 'Candy', 'Toys'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is chicken a healthy food?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Egg Expert Quiz',
    description: 'What do you know about eggs?',
    relatedFoodGroup: 'protein',
    difficulty: 'easy',
    ageGroup: ['1-2', '2-3', '3-5'],
    questions: [
      {
        questionText: 'What shape is an egg?',
        options: ['Square', 'Triangle', 'Oval', 'Star'],
        correctAnswer: 2,
        points: 10,
      },
      {
        questionText: 'What color is the inside of a cooked egg?',
        options: ['Yellow and white', 'Red and blue', 'Green', 'Purple'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Where do eggs come from?',
        options: ['Trees', 'Chickens', 'Ocean', 'Sky'],
        correctAnswer: 1,
        points: 10,
      },
    ],
  },
  {
    title: 'Fish Facts Quiz',
    description: 'Test your fish knowledge',
    relatedFoodGroup: 'protein',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Where do fish live?',
        options: ['In trees', 'In water', 'In the sky', 'Underground'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Fish is good for your...',
        options: ['Hair', 'Brain', 'Toes', 'Ears'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is fish a type of protein?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Bean Power Quiz',
    description: 'How much do you know about beans?',
    relatedFoodGroup: 'protein',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color are black beans?',
        options: ['Red', 'Black', 'Yellow', 'White'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Beans help make you...',
        options: ['Sleepy', 'Strong', 'Sad', 'Angry'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Are beans a plant food?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Turkey Time Quiz',
    description: 'Learn about turkey',
    relatedFoodGroup: 'protein',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What holiday do we eat turkey?',
        options: ['Halloween', 'Thanksgiving', 'Easter', 'New Year'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Turkey is similar to...',
        options: ['Chicken', 'Apple', 'Bread', 'Milk'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Is turkey a good protein?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Tofu Adventure Quiz',
    description: 'What did you learn about tofu?',
    relatedFoodGroup: 'protein',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Tofu is made from...',
        options: ['Milk', 'Soybeans', 'Apples', 'Water'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'What color is tofu?',
        options: ['Red', 'Blue', 'White', 'Green'],
        correctAnswer: 2,
        points: 10,
      },
      {
        questionText: 'Can tofu be cooked many ways?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Beef Basics Quiz',
    description: 'Test your beef knowledge',
    relatedFoodGroup: 'protein',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What animal does beef come from?',
        options: ['Pig', 'Cow', 'Chicken', 'Fish'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Beef has lots of...',
        options: ['Sugar', 'Protein', 'Water', 'Salt'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Can beef help you grow?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Pork Knowledge Quiz',
    description: 'What do you know about pork?',
    relatedFoodGroup: 'protein',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What animal is pork from?',
        options: ['Cow', 'Pig', 'Chicken', 'Turkey'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Ham is a type of...',
        options: ['Fruit', 'Vegetable', 'Pork', 'Candy'],
        correctAnswer: 2,
        points: 10,
      },
      {
        questionText: 'Is pork a protein food?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Chickpea Challenge Quiz',
    description: 'Test your chickpea smarts',
    relatedFoodGroup: 'protein',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What shape are chickpeas?',
        options: ['Square', 'Round', 'Triangle', 'Flat'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Hummus is made from...',
        options: ['Chickpeas', 'Carrots', 'Milk', 'Bread'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Are chickpeas healthy?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Nuts & Seeds Quiz',
    description: 'Learn about nuts and seeds',
    relatedFoodGroup: 'protein',
    difficulty: 'medium',
    ageGroup: ['3-5'],
    questions: [
      {
        questionText: 'Where do nuts grow?',
        options: ['In water', 'On trees', 'Underground only', 'In the sky'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Nuts have healthy...',
        options: ['Fats', 'Sugar', 'Salt', 'Water'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Should you chew nuts carefully?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },

  // VEGETABLE QUIZZES (12)
  {
    title: 'Carrot Quiz',
    description: 'What do you know about carrots?',
    relatedFoodGroup: 'vegetables',
    difficulty: 'easy',
    ageGroup: ['1-2', '2-3', '3-5'],
    questions: [
      {
        questionText: 'What color are most carrots?',
        options: ['Blue', 'Orange', 'Purple', 'Black'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Carrots grow...',
        options: ['In trees', 'Underground', 'In water', 'In the air'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Carrots are good for your...',
        options: ['Eyes', 'Ears', 'Toes', 'Hair'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Broccoli Brain Quiz',
    description: 'Test your broccoli knowledge',
    relatedFoodGroup: 'vegetables',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Broccoli looks like...',
        options: ['Tiny trees', 'Flowers', 'Rocks', 'Clouds'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'What color is broccoli?',
        options: ['Red', 'Yellow', 'Green', 'White'],
        correctAnswer: 2,
        points: 10,
      },
      {
        questionText: 'Is broccoli a vegetable?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Sweet Potato Quiz',
    description: 'Sweet potato facts',
    relatedFoodGroup: 'vegetables',
    difficulty: 'easy',
    ageGroup: ['1-2', '2-3', '3-5'],
    questions: [
      {
        questionText: 'Are sweet potatoes sweet?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'What color is the inside?',
        options: ['Blue', 'Orange', 'Green', 'Purple'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Sweet potatoes grow...',
        options: ['On trees', 'Underground', 'In water', 'In the sky'],
        correctAnswer: 1,
        points: 10,
      },
    ],
  },
  {
    title: 'Spinach Strength Quiz',
    description: 'Learn about spinach',
    relatedFoodGroup: 'vegetables',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is spinach?',
        options: ['Red', 'Green', 'Yellow', 'White'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Spinach makes you...',
        options: ['Tired', 'Strong', 'Sick', 'Sad'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is spinach a leafy vegetable?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Peas Quiz',
    description: 'Peas in a pod quiz',
    relatedFoodGroup: 'vegetables',
    difficulty: 'easy',
    ageGroup: ['1-2', '2-3', '3-5'],
    questions: [
      {
        questionText: 'What shape are peas?',
        options: ['Square', 'Round', 'Triangle', 'Flat'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Peas come in a...',
        options: ['Box', 'Pod', 'Bag', 'Cup'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'What color are peas?',
        options: ['Red', 'Green', 'Blue', 'Yellow'],
        correctAnswer: 1,
        points: 10,
      },
    ],
  },
  {
    title: 'Bell Pepper Quiz',
    description: 'Colorful pepper quiz',
    relatedFoodGroup: 'vegetables',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Bell peppers come in many...',
        options: ['Sizes', 'Colors', 'Flavors', 'All of these'],
        correctAnswer: 3,
        points: 10,
      },
      {
        questionText: 'Which is NOT a bell pepper color?',
        options: ['Red', 'Green', 'Yellow', 'Blue'],
        correctAnswer: 3,
        points: 10,
      },
      {
        questionText: 'Are bell peppers crunchy?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Tomato Quiz',
    description: 'Fruit or vegetable?',
    relatedFoodGroup: 'vegetables',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color are ripe tomatoes?',
        options: ['Blue', 'Red', 'Purple', 'Black'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Tomatoes grow on...',
        options: ['Trees', 'Vines', 'Bushes', 'Underground'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is a tomato both a fruit and vegetable?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Cucumber Cool Quiz',
    description: 'Cucumber facts',
    relatedFoodGroup: 'vegetables',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is a cucumber?',
        options: ['Red', 'Green', 'Orange', 'Yellow'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Cucumbers are mostly...',
        options: ['Sugar', 'Water', 'Salt', 'Oil'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Are cucumbers refreshing?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Corn Quiz',
    description: 'Golden corn knowledge',
    relatedFoodGroup: 'vegetables',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is corn?',
        options: ['Red', 'Yellow', 'Blue', 'Green'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Corn grows on a...',
        options: ['Tree', 'Cob', 'Vine', 'Bush'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is popcorn made from corn?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Cauliflower Quiz',
    description: 'White veggie wonder',
    relatedFoodGroup: 'vegetables',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is cauliflower usually?',
        options: ['Red', 'White', 'Black', 'Blue'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Cauliflower is related to...',
        options: ['Broccoli', 'Carrots', 'Apples', 'Rice'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Can cauliflower be riced?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Green Beans Quiz',
    description: 'String bean facts',
    relatedFoodGroup: 'vegetables',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What shape are green beans?',
        options: ['Round', 'Long', 'Square', 'Star'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Green beans are...',
        options: ['Crunchy', 'Soft', 'Hard', 'Sticky'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Are green beans vegetables?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Zucchini Quiz',
    description: 'Summer squash quiz',
    relatedFoodGroup: 'vegetables',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is zucchini?',
        options: ['Red', 'Green', 'Purple', 'Orange'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Zucchini is a type of...',
        options: ['Fruit', 'Squash', 'Grain', 'Dairy'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Can you make noodles from zucchini?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },

  // FRUIT QUIZZES (10)
  {
    title: 'Banana Quiz',
    description: 'Go bananas with this quiz!',
    relatedFoodGroup: 'fruit',
    difficulty: 'easy',
    ageGroup: ['1-2', '2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is a ripe banana?',
        options: ['Green', 'Yellow', 'Red', 'Blue'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'What shape is a banana?',
        options: ['Round', 'Curved', 'Square', 'Triangle'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Do you peel a banana?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Apple Quiz',
    description: 'Apple a day quiz',
    relatedFoodGroup: 'fruit',
    difficulty: 'easy',
    ageGroup: ['1-2', '2-3', '3-5'],
    questions: [
      {
        questionText: 'Apples grow on...',
        options: ['Vines', 'Trees', 'Bushes', 'Ground'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Which is an apple color?',
        options: ['Red', 'Green', 'Yellow', 'All of these'],
        correctAnswer: 3,
        points: 10,
      },
      {
        questionText: 'Are apples crunchy?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Berry Quiz',
    description: 'Berry knowledge test',
    relatedFoodGroup: 'fruit',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color are blueberries?',
        options: ['Red', 'Blue', 'Yellow', 'Green'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Berries are usually...',
        options: ['Big', 'Small', 'Huge', 'Giant'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Are strawberries red?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Orange Quiz',
    description: 'Citrus challenge',
    relatedFoodGroup: 'fruit',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is an orange?',
        options: ['Blue', 'Orange', 'Purple', 'Black'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Oranges have lots of...',
        options: ['Protein', 'Vitamin C', 'Salt', 'Sugar'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Do you peel an orange?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Mango Quiz',
    description: 'Tropical fruit fun',
    relatedFoodGroup: 'fruit',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Mangoes are...',
        options: ['Sour', 'Sweet', 'Salty', 'Bitter'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Where do mangoes grow?',
        options: ['Cold places', 'Warm places', 'Snow', 'Ice'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Are mangoes juicy?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Watermelon Quiz',
    description: 'Big fruit quiz',
    relatedFoodGroup: 'fruit',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is watermelon inside?',
        options: ['Red', 'Blue', 'Yellow', 'Purple'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Watermelon has...',
        options: ['Seeds', 'Bones', 'Leaves', 'Roots'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Is watermelon full of water?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Grape Quiz',
    description: 'Little fruit knowledge',
    relatedFoodGroup: 'fruit',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Grapes grow in...',
        options: ['Bunches', 'Rows', 'Pairs', 'Alone'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Which is a grape color?',
        options: ['Green', 'Purple', 'Red', 'All of these'],
        correctAnswer: 3,
        points: 10,
      },
      {
        questionText: 'Are grapes small?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Pineapple Quiz',
    description: 'Spiky fruit test',
    relatedFoodGroup: 'fruit',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Pineapples have a...',
        options: ['Crown', 'Hat', 'Bow', 'Ribbon'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'The outside of pineapple is...',
        options: ['Soft', 'Spiky', 'Smooth', 'Fuzzy'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Are pineapples tropical?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Peach & Pear Quiz',
    description: 'Soft fruit knowledge',
    relatedFoodGroup: 'fruit',
    difficulty: 'easy',
    ageGroup: ['1-2', '2-3', '3-5'],
    questions: [
      {
        questionText: 'Peaches are...',
        options: ['Hard', 'Soft', 'Crunchy', 'Tough'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'What shape is a pear?',
        options: ['Round', 'Pear-shaped', 'Square', 'Triangle'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Are these fruits sweet?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Kiwi Quiz',
    description: 'Fuzzy fruit fun',
    relatedFoodGroup: 'fruit',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'The outside of kiwi is...',
        options: ['Fuzzy', 'Smooth', 'Spiky', 'Wet'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'What color is kiwi inside?',
        options: ['Red', 'Green', 'Blue', 'Orange'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Do kiwis have tiny seeds?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },

  // CARBS QUIZZES (8)
  {
    title: 'Rice Quiz',
    description: 'Rice knowledge test',
    relatedFoodGroup: 'carbs',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'What color is white rice?',
        options: ['Black', 'White', 'Red', 'Blue'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Rice gives you...',
        options: ['Energy', 'Sleep', 'Sadness', 'Fear'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Is rice eaten around the world?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Pasta Quiz',
    description: 'Pasta shapes quiz',
    relatedFoodGroup: 'carbs',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Pasta comes in many...',
        options: ['Colors only', 'Shapes', 'Sizes only', 'Shapes and sizes'],
        correctAnswer: 3,
        points: 10,
      },
      {
        questionText: 'Spaghetti is...',
        options: ['Round', 'Long', 'Square', 'Tiny'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is pasta a carb?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Bread Quiz',
    description: 'Bread basics',
    relatedFoodGroup: 'carbs',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Bread is made from...',
        options: ['Milk', 'Grains', 'Fruit', 'Meat'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Toast is...',
        options: ['Cold bread', 'Heated bread', 'Frozen bread', 'Wet bread'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is bread soft?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Oatmeal Quiz',
    description: 'Breakfast grain quiz',
    relatedFoodGroup: 'carbs',
    difficulty: 'easy',
    ageGroup: ['1-2', '2-3', '3-5'],
    questions: [
      {
        questionText: 'Oatmeal is often eaten for...',
        options: ['Breakfast', 'Dinner', 'Snack', 'Dessert'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Oatmeal is...',
        options: ['Crunchy', 'Warm and soft', 'Cold', 'Hard'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Can you add fruit to oatmeal?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Quinoa Quiz',
    description: 'Super grain test',
    relatedFoodGroup: 'carbs',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Quinoa is a...',
        options: ['Vegetable', 'Grain', 'Fruit', 'Dairy'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Quinoa has lots of...',
        options: ['Sugar', 'Protein', 'Salt', 'Fat'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is quinoa healthy?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Cereal Quiz',
    description: 'Breakfast cereal knowledge',
    relatedFoodGroup: 'carbs',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Cereal is eaten with...',
        options: ['Milk', 'Water', 'Juice', 'Soda'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Cereal is usually...',
        options: ['Soft', 'Crunchy', 'Wet', 'Warm'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is cereal a breakfast food?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Tortilla Quiz',
    description: 'Flatbread facts',
    relatedFoodGroup: 'carbs',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Tortillas are...',
        options: ['Round', 'Square', 'Triangle', 'Star'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'You can make a wrap with...',
        options: ['Tortillas', 'Milk', 'Juice', 'Apples'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Are tortillas flat?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Popcorn Quiz',
    description: 'Pop quiz about popcorn!',
    relatedFoodGroup: 'carbs',
    difficulty: 'easy',
    ageGroup: ['3-5'],
    questions: [
      {
        questionText: 'Popcorn is made from...',
        options: ['Rice', 'Corn', 'Wheat', 'Oats'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Popcorn makes a sound when...',
        options: ['It grows', 'It pops', 'You eat it', 'It sleeps'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is popcorn a snack?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },

  // DAIRY QUIZZES (6)
  {
    title: 'Milk Quiz',
    description: 'All about milk',
    relatedFoodGroup: 'dairy',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Milk comes from...',
        options: ['Trees', 'Cows', 'Fish', 'Birds'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'What color is milk?',
        options: ['Red', 'White', 'Blue', 'Green'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is milk good for bones?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Yogurt Quiz',
    description: 'Creamy yogurt knowledge',
    relatedFoodGroup: 'dairy',
    difficulty: 'easy',
    ageGroup: ['1-2', '2-3', '3-5'],
    questions: [
      {
        questionText: 'Yogurt is...',
        options: ['Crunchy', 'Creamy', 'Hard', 'Dry'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Yogurt is made from...',
        options: ['Milk', 'Water', 'Juice', 'Oil'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Can you add fruit to yogurt?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Cheese Quiz',
    description: 'Say cheese!',
    relatedFoodGroup: 'dairy',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Cheese is made from...',
        options: ['Milk', 'Bread', 'Fruit', 'Vegetables'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Cheese comes in many...',
        options: ['Types', 'Colors', 'Flavors', 'All of these'],
        correctAnswer: 3,
        points: 10,
      },
      {
        questionText: 'Is cheese a dairy food?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Ice Cream Quiz',
    description: 'Cool treat quiz',
    relatedFoodGroup: 'dairy',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Ice cream is...',
        options: ['Hot', 'Cold', 'Warm', 'Room temperature'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Ice cream is made from...',
        options: ['Water', 'Milk', 'Juice', 'Oil'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is ice cream a treat?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Butter Quiz',
    description: 'Butter basics',
    relatedFoodGroup: 'dairy',
    difficulty: 'easy',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Butter is...',
        options: ['Yellow', 'Blue', 'Green', 'Purple'],
        correctAnswer: 0,
        points: 10,
      },
      {
        questionText: 'Butter goes on...',
        options: ['Shoes', 'Toast', 'Hair', 'Toys'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is butter made from cream?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
  {
    title: 'Cottage Cheese Quiz',
    description: 'Lumpy cheese quiz',
    relatedFoodGroup: 'dairy',
    difficulty: 'medium',
    ageGroup: ['2-3', '3-5'],
    questions: [
      {
        questionText: 'Cottage cheese is...',
        options: ['Smooth', 'Lumpy', 'Hard', 'Crunchy'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Cottage cheese has lots of...',
        options: ['Sugar', 'Protein', 'Salt', 'Oil'],
        correctAnswer: 1,
        points: 10,
      },
      {
        questionText: 'Is cottage cheese healthy?',
        options: ['Yes', 'No'],
        correctAnswer: 0,
        points: 10,
      },
    ],
  },
];

console.log(`Total quizzes to seed: ${quizzesData.length}`);

// Seed function
async function seedQuizzes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing quizzes
    await Quiz.deleteMany({});
    console.log('Cleared existing quizzes');

    // Insert quizzes
    const inserted = await Quiz.insertMany(quizzesData);
    console.log(`✅ Successfully seeded ${inserted.length} quizzes`);

    // Try to link quizzes to videos (if videos exist)
    try {
      const videos = await Video.find();
      if (videos.length > 0) {
        console.log('Linking quizzes to videos...');
        for (const video of videos) {
          const matchingQuiz = await Quiz.findOne({
            relatedFoodGroup: video.category,
          });
          if (matchingQuiz) {
            video.relatedQuiz = matchingQuiz._id;
            await video.save();
          }
        }
        console.log('✅ Linked quizzes to videos');
      }
    } catch (linkError) {
      console.log('Could not link quizzes to videos:', linkError.message);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error seeding quizzes:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  seedQuizzes();
}

module.exports = { seedQuizzes, quizzesData };