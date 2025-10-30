/**
 * Validation Middleware
 * Request validation for API endpoints
 */

const mongoose = require('mongoose');

/**
 * Validate MongoDB ObjectId
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format`,
      });
    }

    next();
  };
};

/**
 * Validate email format
 */
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * At least 6 characters
 */
const validatePassword = (password) => {
  return password && password.length >= 6;
};

/**
 * Validate user registration
 */
const validateUserRegistration = (req, res, next) => {
  const { email, password, name } = req.body;

  // Check required fields
  if (!email || !password || !name) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email, password, and name',
    });
  }

  // Validate email format
  if (!validateEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address',
    });
  }

  // Validate password strength
  if (!validatePassword(password)) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long',
    });
  }

  // Validate name length
  if (name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Name must be at least 2 characters long',
    });
  }

  next();
};

/**
 * Validate user login
 */
const validateUserLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password',
    });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address',
    });
  }

  next();
};

/**
 * Validate child profile creation
 */
const validateChildProfile = (req, res, next) => {
  const { name, dateOfBirth, age, gender } = req.body;

  // Check required fields
  if (!name || !dateOfBirth || !age || !gender) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, dateOfBirth, age, and gender',
    });
  }

  // Validate name
  if (name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Child name must be at least 2 characters long',
    });
  }

  // Validate date of birth
  const dob = new Date(dateOfBirth);
  if (isNaN(dob.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid date of birth format',
    });
  }

  // Validate age
  const validAges = ['6mons', '9mons', '12mons', '18mons', '24mons', '3years', '4years', '5years'];
  if (!validAges.includes(age)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid age category',
    });
  }

  // Validate gender
  const validGenders = ['male', 'female', 'other'];
  if (!validGenders.includes(gender)) {
    return res.status(400).json({
      success: false,
      message: 'Gender must be male, female, or other',
    });
  }

  next();
};

/**
 * Validate meal logging
 */
const validateMealLogging = (req, res, next) => {
  const { child, mealType, date, foods } = req.body;

  // Check required fields
  if (!child || !mealType || !date || !foods) {
    return res.status(400).json({
      success: false,
      message: 'Please provide child, mealType, date, and foods',
    });
  }

  // Validate child ID
  if (!mongoose.Types.ObjectId.isValid(child)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid child ID',
    });
  }

  // Validate meal type
  const validMealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
  if (!validMealTypes.includes(mealType)) {
    return res.status(400).json({
      success: false,
      message: 'Meal type must be breakfast, lunch, dinner, or snack',
    });
  }

  // Validate date
  const mealDate = new Date(date);
  if (isNaN(mealDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid date format',
    });
  }

  // Validate foods array
  if (!Array.isArray(foods) || foods.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Foods must be a non-empty array',
    });
  }

  // Validate each food item
  for (let i = 0; i < foods.length; i++) {
    const food = foods[i];

    if (!food.foodItem || !mongoose.Types.ObjectId.isValid(food.foodItem)) {
      return res.status(400).json({
        success: false,
        message: `Invalid food item ID at index ${i}`,
      });
    }

    if (typeof food.quantity !== 'number' || food.quantity < 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid quantity at index ${i}`,
      });
    }

    if (typeof food.consumed !== 'number' || food.consumed < 0 || food.consumed > 5) {
      return res.status(400).json({
        success: false,
        message: `Consumed rating must be between 0 and 5 at index ${i}`,
      });
    }
  }

  next();
};

/**
 * Validate video watch request
 */
const validateVideoWatch = (req, res, next) => {
  const { childId, watchTime, completed } = req.body;

  if (!childId) {
    return res.status(400).json({
      success: false,
      message: 'Child ID is required',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(childId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid child ID',
    });
  }

  if (watchTime !== undefined && (typeof watchTime !== 'number' || watchTime < 0)) {
    return res.status(400).json({
      success: false,
      message: 'Watch time must be a positive number',
    });
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    return res.status(400).json({
      success: false,
      message: 'Completed must be a boolean value',
    });
  }

  next();
};

/**
 * Validate quiz submission
 */
const validateQuizSubmission = (req, res, next) => {
  const { childId, answers } = req.body;

  if (!childId) {
    return res.status(400).json({
      success: false,
      message: 'Child ID is required',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(childId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid child ID',
    });
  }

  if (!Array.isArray(answers)) {
    return res.status(400).json({
      success: false,
      message: 'Answers must be an array',
    });
  }

  // Validate each answer is a number
  for (let i = 0; i < answers.length; i++) {
    if (typeof answers[i] !== 'number') {
      return res.status(400).json({
        success: false,
        message: `Answer at index ${i} must be a number`,
      });
    }
  }

  next();
};

/**
 * Validate pagination parameters
 */
const validatePagination = (req, res, next) => {
  const { page, limit } = req.query;

  if (page !== undefined) {
    const pageNum = parseInt(page);
    if (isNaN(pageNum) || pageNum < 1) {
      return res.status(400).json({
        success: false,
        message: 'Page must be a positive integer',
      });
    }
    req.query.page = pageNum;
  }

  if (limit !== undefined) {
    const limitNum = parseInt(limit);
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      return res.status(400).json({
        success: false,
        message: 'Limit must be between 1 and 100',
      });
    }
    req.query.limit = limitNum;
  }

  next();
};

/**
 * Validate date range
 */
const validateDateRange = (req, res, next) => {
  const { startDate, endDate } = req.query;

  if (startDate) {
    const start = new Date(startDate);
    if (isNaN(start.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid start date format',
      });
    }
    req.query.startDate = start;
  }

  if (endDate) {
    const end = new Date(endDate);
    if (isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid end date format',
      });
    }
    req.query.endDate = end;
  }

  if (startDate && endDate && req.query.startDate > req.query.endDate) {
    return res.status(400).json({
      success: false,
      message: 'Start date must be before end date',
    });
  }

  next();
};

/**
 * Sanitize input - remove potential XSS
 */
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj === 'string') {
      return obj.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    }
    if (typeof obj === 'object' && obj !== null) {
      for (let key in obj) {
        obj[key] = sanitize(obj[key]);
      }
    }
    return obj;
  };

  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  req.params = sanitize(req.params);

  next();
};

/**
 * Validate search query
 */
const validateSearchQuery = (req, res, next) => {
  const { q } = req.query;

  if (!q || typeof q !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Search query (q) is required',
    });
  }

  if (q.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Search query must be at least 2 characters',
    });
  }

  if (q.length > 100) {
    return res.status(400).json({
      success: false,
      message: 'Search query must be less than 100 characters',
    });
  }

  next();
};

module.exports = {
  validateObjectId,
  validateEmail,
  validatePassword,
  validateUserRegistration,
  validateUserLogin,
  validateChildProfile,
  validateMealLogging,
  validateVideoWatch,
  validateQuizSubmission,
  validatePagination,
  validateDateRange,
  sanitizeInput,
  validateSearchQuery,
};