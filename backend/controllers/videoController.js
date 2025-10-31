const Video = require('../../models/Video');
const WatchHistory = require('../../models/WatchHistory');
const Child = require('../../models/Child');

/**
 * @desc    Get all videos with optional filtering
 * @route   GET /api/videos
 * @access  Private
 */
exports.getAllVideos = async (req, res, next) => {
  try {
    const { foodGroup, ageMin, ageMax, search, limit = 50, page = 1 } = req.query;

    // Build query
    const query = { isActive: true };

    if (foodGroup) {
      query[`foodTags.${foodGroup}`] = { $exists: true, $ne: [] };
    }

    if (ageMin || ageMax) {
      query['ageRange.min'] = {};
      query['ageRange.max'] = {};
      if (ageMin) query['ageRange.min'].$lte = parseInt(ageMin);
      if (ageMax) query['ageRange.max'].$gte = parseInt(ageMax);
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Execute query
    const skip = (page - 1) * limit;
    const videos = await Video.find(query)
      .limit(parseInt(limit))
      .skip(skip)
      .populate('quizId');

    const total = await Video.countDocuments(query);

    res.status(200).json({
      success: true,
      count: videos.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      videos
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a specific video
 * @route   GET /api/videos/:videoId
 * @access  Private
 */
exports.getVideoById = async (req, res, next) => {
  try {
    const { videoId } = req.params;

    const video = await Video.findById(videoId).populate('quizId');

    if (!video || !video.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    res.status(200).json({
      success: true,
      video
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get videos triggered by a specific meal
 * @route   GET /api/videos/triggered/:mealId
 * @access  Private
 */
exports.getTriggeredVideos = async (req, res, next) => {
  try {
    const { mealId } = req.params;
    const Meal = require('../../models/Meal');

    const meal = await Meal.findOne({
      _id: mealId,
      parentId: req.user._id
    }).populate('triggeredVideos');

    if (!meal) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found'
      });
    }

    res.status(200).json({
      success: true,
      count: meal.triggeredVideos.length,
      videos: meal.triggeredVideos
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Record video watch history
 * @route   POST /api/videos/watched
 * @access  Private
 */
exports.recordWatchHistory = async (req, res, next) => {
  try {
    const {
      childId,
      videoId,
      mealId,
      duration,
      completionPercentage,
      triggeredBy = 'content-library'
    } = req.body;

    // Verify child belongs to user
    const child = await Child.findOne({ _id: childId, parentId: req.user._id });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Verify video exists
    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Create watch history record
    const watchHistory = await WatchHistory.create({
      childId,
      videoId,
      mealId: mealId || null,
      duration: duration || 0,
      completionPercentage: completionPercentage || 0,
      isCompleted: completionPercentage >= 90, // Consider 90%+ as completed
      triggeredBy,
      watchedFoodGroups: Object.keys(video.foodTags).filter(
        key => video.foodTags[key] && video.foodTags[key].length > 0
      ),
      startedAt: new Date(),
      completedAt: completionPercentage >= 90 ? new Date() : null
    });

    // Update video view count
    video.views = (video.views || 0) + 1;
    await video.save();

    res.status(201).json({
      success: true,
      message: 'Watch history recorded',
      watchHistory: {
        id: watchHistory._id,
        isCompleted: watchHistory.isCompleted,
        completionPercentage: watchHistory.completionPercentage
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get watch history for a child
 * @route   GET /api/videos/history/:childId
 * @access  Private
 */
exports.getWatchHistory = async (req, res, next) => {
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
    const history = await WatchHistory.find({ childId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .populate('videoId')
      .populate('mealId');

    const total = await WatchHistory.countDocuments({ childId });

    res.status(200).json({
      success: true,
      count: history.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      history
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get video statistics for a child
 * @route   GET /api/videos/stats/:childId
 * @access  Private
 */
exports.getVideoStats = async (req, res, next) => {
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

    // Get watch history
    const history = await WatchHistory.find({
      childId,
      createdAt: { $gte: startDate }
    });

    // Calculate statistics
    const stats = {
      totalVideosWatched: history.length,
      completedVideos: history.filter(h => h.isCompleted).length,
      totalWatchTime: history.reduce((sum, h) => sum + (h.duration || 0), 0), // seconds
      avgCompletionRate: (
        history.reduce((sum, h) => sum + h.completionPercentage, 0) / history.length || 0
      ).toFixed(2),
      videosPerDay: (history.length / days).toFixed(2),
      foodGroupsExplored: [...new Set(history.flatMap(h => h.watchedFoodGroups || []))],
      recentVideos: history.slice(0, 5)
    };

    res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update video completion percentage (for progressive updates)
 * @route   PUT /api/videos/watched/:watchHistoryId
 * @access  Private
 */
exports.updateWatchProgress = async (req, res, next) => {
  try {
    const { watchHistoryId } = req.params;
    const { completionPercentage, duration } = req.body;

    const watchHistory = await WatchHistory.findById(watchHistoryId)
      .populate('childId');

    if (!watchHistory) {
      return res.status(404).json({
        success: false,
        message: 'Watch history not found'
      });
    }

    // Verify child belongs to user
    if (watchHistory.childId.parentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    // Update progress
    watchHistory.completionPercentage = completionPercentage;
    if (duration) watchHistory.duration = duration;
    
    if (completionPercentage >= 90 && !watchHistory.isCompleted) {
      watchHistory.isCompleted = true;
      watchHistory.completedAt = new Date();
    }

    await watchHistory.save();

    res.status(200).json({
      success: true,
      message: 'Watch progress updated',
      watchHistory
    });
  } catch (error) {
    next(error);
  }
};
