const Quiz = require('../../models/Quiz');
const QuizResult = require('../../models/QuizResult');
const Child = require('../../models/Child');
const Video = require('../../models/Video');

/**
 * @desc    Get quiz for a video
 * @route   GET /api/quizzes/video/:videoId
 * @access  Private
 */
exports.getQuizByVideo = async (req, res, next) => {
  try {
    const { videoId } = req.params;

    // Verify video exists
    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Get quiz
    const quiz = await Quiz.findOne({ videoId });
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found for this video'
      });
    }

    // Remove correct answer information from questions
    const sanitizedQuiz = {
      _id: quiz._id,
      videoId: quiz.videoId,
      title: quiz.title,
      passingScore: quiz.passingScore,
      totalPoints: quiz.totalPoints,
      questions: quiz.questions.map(q => ({
        questionId: q.questionId,
        questionText: q.questionText,
        questionType: q.questionType,
        options: q.options?.map(opt => ({
          optionId: opt.optionId,
          text: opt.text
          // Don't send isCorrect to client
        })),
        pairs: q.pairs,
        imageUrl: q.imageUrl,
        audioUrl: q.audioUrl,
        points: q.points
        // Don't send explanation until after submission
      }))
    };

    res.status(200).json({
      success: true,
      quiz: sanitizedQuiz
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit quiz answers and calculate score
 * @route   POST /api/quizzes/submit
 * @access  Private
 */
exports.submitQuiz = async (req, res, next) => {
  try {
    const {
      childId,
      quizId,
      videoId,
      mealId,
      answers,
      startedAt,
      completedAt
    } = req.body;

    // Verify child belongs to user
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Get quiz with correct answers
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Calculate score
    let correctAnswers = 0;
    let earnedPoints = 0;
    const gradedAnswers = [];

    answers.forEach(answer => {
      const question = quiz.questions.find(q => q.questionId === answer.questionId);
      
      if (!question) return;

      let isCorrect = false;

      // Check answer based on question type
      if (question.questionType === 'multiple-choice') {
        const correctOption = question.options.find(opt => opt.isCorrect);
        isCorrect = answer.selectedAnswer === correctOption?.optionId;
      } else if (question.questionType === 'true-false') {
        const correctOption = question.options.find(opt => opt.isCorrect);
        isCorrect = answer.selectedAnswer === correctOption?.optionId;
      } else if (question.questionType === 'matching') {
        // For matching, check if all pairs are correct
        isCorrect = JSON.stringify(answer.selectedAnswer) === JSON.stringify(question.pairs);
      }

      if (isCorrect) {
        correctAnswers++;
        earnedPoints += question.points;
      }

      gradedAnswers.push({
        questionId: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        timeSpent: answer.timeSpent || 0,
        explanation: question.explanation
      });
    });

    // Calculate percentage
    const percentage = Math.round((correctAnswers / quiz.questions.length) * 100);
    const passed = percentage >= quiz.passingScore;

    // Calculate stickers earned (1 sticker per 20% score)
    const stickersEarned = Math.floor(percentage / 20);

    // Check for badge eligibility
    const badgesEarned = [];
    
    // Perfect score badge
    if (percentage === 100) {
      badgesEarned.push({
        badgeId: 'perfect_score',
        name: 'Perfect Score!',
        icon: 'star'
      });
    }
    
    // First quiz completion badge
    const previousQuizzes = await QuizResult.countDocuments({ childId });
    if (previousQuizzes === 0) {
      badgesEarned.push({
        badgeId: 'first_quiz',
        name: 'Quiz Master',
        icon: 'trophy'
      });
    }

    // Passing grade badge
    if (passed) {
      badgesEarned.push({
        badgeId: 'quiz_passed',
        name: 'Quiz Champion',
        icon: 'medal'
      });
    }

    // Calculate duration
    const duration = completedAt && startedAt
      ? Math.floor((new Date(completedAt) - new Date(startedAt)) / 1000)
      : 0;

    // Create quiz result
    const quizResult = await QuizResult.create({
      childId,
      quizId,
      videoId,
      mealId: mealId || null,
      answers: gradedAnswers,
      totalQuestions: quiz.questions.length,
      correctAnswers,
      totalPoints: quiz.totalPoints,
      earnedPoints,
      percentage,
      passed,
      stickersEarned,
      badgesEarned,
      startedAt: startedAt || new Date(),
      completedAt: completedAt || new Date(),
      duration
    });

    // Update child's rewards
    child.rewards.totalStickers += stickersEarned;
    
    badgesEarned.forEach(badge => {
      const existingBadge = child.rewards.badges.find(b => b.badgeId === badge.badgeId);
      if (!existingBadge) {
        child.rewards.badges.push({
          badgeId: badge.badgeId,
          name: badge.name,
          earnedAt: new Date()
        });
      }
    });

    await child.save();

    res.status(201).json({
      success: true,
      message: passed ? 'Quiz passed! Great job! 🎉' : 'Quiz completed! Keep learning! 📚',
      result: {
        id: quizResult._id,
        totalQuestions: quizResult.totalQuestions,
        correctAnswers: quizResult.correctAnswers,
        percentage: quizResult.percentage,
        passed: quizResult.passed,
        earnedPoints: quizResult.earnedPoints,
        totalPoints: quiz.totalPoints,
        stickersEarned: quizResult.stickersEarned,
        badgesEarned: quizResult.badgesEarned,
        answers: gradedAnswers,
        duration: quizResult.duration
      },
      childRewards: {
        totalStickers: child.rewards.totalStickers,
        badges: child.rewards.badges,
        level: child.rewards.level
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get quiz results for a child
 * @route   GET /api/quizzes/results/:childId
 * @access  Private
 */
exports.getQuizResults = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { limit = 50, page = 1 } = req.query;

    // Verify child belongs to user
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    const skip = (page - 1) * limit;
    const results = await QuizResult.find({ childId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .populate('quizId')
      .populate('videoId');

    const total = await QuizResult.countDocuments({ childId });

    res.status(200).json({
      success: true,
      count: results.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      results
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get specific quiz result
 * @route   GET /api/quizzes/result/:resultId
 * @access  Private
 */
exports.getQuizResultById = async (req, res, next) => {
  try {
    const { resultId } = req.params;

    const result = await QuizResult.findById(resultId)
      .populate('childId')
      .populate('quizId')
      .populate('videoId');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Quiz result not found'
      });
    }

    // Verify access
    if (result.childId.parentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    res.status(200).json({
      success: true,
      result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get quiz statistics for a child
 * @route   GET /api/quizzes/stats/:childId
 * @access  Private
 */
exports.getQuizStats = async (req, res, next) => {
  try {
    const { childId } = req.params;
    const { days = 30 } = req.query;

    // Verify child belongs to user
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get quiz results
    const results = await QuizResult.find({
      childId,
      createdAt: { $gte: startDate }
    });

    // Calculate statistics
    const stats = {
      totalQuizzes: results.length,
      quizzesPassed: results.filter(r => r.passed).length,
      passRate: results.length > 0 
        ? ((results.filter(r => r.passed).length / results.length) * 100).toFixed(2)
        : 0,
      avgScore: results.length > 0
        ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(2)
        : 0,
      totalStickersEarned: results.reduce((sum, r) => sum + r.stickersEarned, 0),
      totalPointsEarned: results.reduce((sum, r) => sum + r.earnedPoints, 0),
      uniqueBadges: child.rewards.badges.length,
      avgTimePerQuiz: results.length > 0
        ? Math.round(results.reduce((sum, r) => sum + r.duration, 0) / results.length)
        : 0,
      quizzesPerDay: (results.length / days).toFixed(2),
      recentResults: results.slice(0, 5)
    };

    res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    next(error);
  }
};
