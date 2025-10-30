const express = require('express');
const router = express.Router();
const { Quiz, QuizResult, Child } = require('../models');
const { protect, verifyChildAccess } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/quizzes/video/:videoId
// @desc    Get quiz for a specific video
// @access  Private
router.post('/video/:videoId', async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ videoId: req.params.videoId });
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found for this video'
      });
    }
    
    // Don't return correct answers - only return questions
    const quizData = {
      _id: quiz._id,
      videoId: quiz.videoId,
      title: quiz.title,
      passingScore: quiz.passingScore,
      totalPoints: quiz.totalPoints,
      questions: quiz.questions.map(q => ({
        questionId: q.questionId,
        questionText: q.questionText,
        questionType: q.questionType,
        options: q.options?.map(o => ({
          optionId: o.optionId,
          text: o.text
          // Don't send isCorrect
        })),
        pairs: q.pairs,
        imageUrl: q.imageUrl,
        audioUrl: q.audioUrl,
        points: q.points
      }))
    };
    
    res.status(200).json({
      success: true,
      data: { quiz: quizData }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/quizzes/submit
// @desc    Submit quiz answers and get results with rewards
// @access  Private
router.post('/submit', async (req, res, next) => {
  try {
    const { childId, quizId, videoId, mealId, answers, startedAt } = req.body;
    
    // Verify child belongs to parent
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }
    
    // Get quiz
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Grade the quiz
    const results = quiz.gradeQuiz(answers);
    
    // Calculate stickers earned
    const stickersEarned = QuizResult.calculateStickers(results.percentage);
    
    // Check for badges (simplified - can be enhanced)
    const badgesEarned = QuizResult.checkBadges(results.percentage, 0);
    
    // Create quiz result
    const quizResult = await QuizResult.create({
      childId,
      quizId,
      videoId,
      mealId,
      answers: results.answers,
      totalQuestions: results.totalQuestions,
      correctAnswers: results.correctAnswers,
      totalPoints: results.totalPoints,
      earnedPoints: results.earnedPoints,
      percentage: results.percentage,
      passed: results.passed,
      stickersEarned,
      badgesEarned,
      startedAt: startedAt || new Date(),
      completedAt: new Date(),
      duration: Math.round((new Date() - new Date(startedAt)) / 1000)
    });
    
    // Update child's rewards
    await Child.findByIdAndUpdate(childId, {
      $inc: { 'rewards.totalStickers': stickersEarned }
    });
    
    // Award badges if any
    if (badgesEarned.length > 0) {
      await Child.findByIdAndUpdate(childId, {
        $push: { 'rewards.badges': { $each: badgesEarned } }
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Quiz submitted successfully',
      data: {
        result: {
          percentage: results.percentage,
          passed: results.passed,
          correctAnswers: results.correctAnswers,
          totalQuestions: results.totalQuestions,
          earnedPoints: results.earnedPoints,
          totalPoints: results.totalPoints
        },
        rewards: {
          stickers: stickersEarned,
          badges: badgesEarned
        },
        quizResultId: quizResult._id
      }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/quizzes/results/:childId
// @desc    Get quiz results history for a child
// @access  Private (Parent)
router.get('/results/:childId', verifyChildAccess, async (req, res, next) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    
    const results = await QuizResult.find({ childId: req.params.childId })
      .populate('videoId quizId')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    const totalCount = await QuizResult.countDocuments({ childId: req.params.childId });
    
    // Calculate statistics
    const stats = {
      totalQuizzes: totalCount,
      averageScore: 0,
      totalStickers: 0,
      totalBadges: 0
    };
    
    if (results.length > 0) {
      stats.averageScore = Math.round(
        results.reduce((sum, r) => sum + r.percentage, 0) / results.length
      );
      stats.totalStickers = results.reduce((sum, r) => sum + r.stickersEarned, 0);
      stats.totalBadges = results.reduce((sum, r) => sum + r.badgesEarned.length, 0);
    }
    
    res.status(200).json({
      success: true,
      count: results.length,
      total: totalCount,
      data: { results, stats }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/quizzes/result/:resultId
// @desc    Get single quiz result details
// @access  Private
router.get('/result/:resultId', async (req, res, next) => {
  try {
    const result = await QuizResult.findById(req.params.resultId)
      .populate('childId videoId quizId');
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Quiz result not found'
      });
    }
    
    // Verify parent has access
    const child = await Child.findById(result.childId);
    if (child.parentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this quiz result'
      });
    }
    
    res.status(200).json({
      success: true,
      data: { result }
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;
