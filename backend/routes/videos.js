const express = require('express');
const router = express.Router();
const { Video, WatchHistory, Child } = require('../models');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/videos
// @desc    Get all videos with optional filtering
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const { foodGroup, childAge, limit = 20, skip = 0 } = req.query;
    
    const query = { isActive: true };
    
    // Filter by food group tags
    if (foodGroup) {
      query[`foodTags.${foodGroup}`] = { $exists: true, $ne: [] };
    }
    
    // Filter by child age
    if (childAge) {
      const ageInMonths = parseInt(childAge);
      query['ageRange.min'] = { $lte: ageInMonths };
      query['ageRange.max'] = { $gte: ageInMonths };
    }
    
    const videos = await Video.find(query)
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    const totalCount = await Video.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: videos.length,
      total: totalCount,
      data: { videos }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/videos/:videoId
// @desc    Get single video details
// @access  Private
router.get('/:videoId', async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.videoId).populate('quizId');
    
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: { video }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/videos/watched
// @desc    Record video watch history
// @access  Private
router.post('/watched', async (req, res, next) => {
  try {
    const { childId, videoId, mealId, duration, completionPercentage, triggeredBy } = req.body;
    
    // Verify child belongs to parent
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }
    
    // Create watch history record
    const watchHistory = await WatchHistory.create({
      childId,
      videoId,
      mealId,
      duration: duration || 0,
      completionPercentage: completionPercentage || 0,
      triggeredBy: triggeredBy || 'meal-logging',
      isCompleted: completionPercentage >= 90 // Consider 90%+ as completed
    });
    
    // Update video view count
    const video = await Video.findById(videoId);
    if (video) {
      await video.incrementViews();
    }
    
    res.status(201).json({
      success: true,
      message: 'Watch history recorded',
      data: { watchHistory }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/videos/history/:childId
// @desc    Get watch history for a child
// @access  Private (Parent)
router.get('/history/:childId', require('../middleware/auth').verifyChildAccess, async (req, res, next) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    
    const history = await WatchHistory.find({ childId: req.params.childId })
      .populate('videoId')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    const totalCount = await WatchHistory.countDocuments({ childId: req.params.childId });
    
    res.status(200).json({
      success: true,
      count: history.length,
      total: totalCount,
      data: { history }
    });
    
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/videos/:watchHistoryId/complete
// @desc    Mark video as completed
// @access  Private
router.put('/:watchHistoryId/complete', async (req, res, next) => {
  try {
    const watchHistory = await WatchHistory.findById(req.params.watchHistoryId);
    
    if (!watchHistory) {
      return res.status(404).json({
        success: false,
        message: 'Watch history not found'
      });
    }
    
    await watchHistory.markCompleted();
    
    res.status(200).json({
      success: true,
      message: 'Video marked as completed',
      data: { watchHistory }
    });
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;
