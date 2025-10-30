/**
 * Analytics Routes
 * API endpoints for analytics and insights
 */

const express = require('express');
const router = express.Router();
const analyticsService = require('../services/analyticsService');
const { protect } = require('../middleware/auth');
const Child = require('../models/Child');

/**
 * @route   GET /api/analytics/child/:childId
 * @desc    Get child analytics for a specific timeframe
 * @access  Private
 */
router.get('/child/:childId', protect, async (req, res) => {
  try {
    const { childId } = req.params;
    const { timeframe } = req.query; // 'week' or 'month'

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const analytics = await analyticsService.getChildAnalytics(
      childId,
      timeframe || 'week'
    );

    res.json(analytics);
  } catch (error) {
    console.error('Get child analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/analytics/dashboard
 * @desc    Get parent dashboard analytics for all children
 * @access  Private
 */
router.get('/dashboard', protect, async (req, res) => {
  try {
    const dashboard = await analyticsService.getParentDashboard(req.user.id);
    res.json(dashboard);
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/analytics/variety/:childId
 * @desc    Get food variety score for a child
 * @access  Private
 */
router.get('/variety/:childId', protect, async (req, res) => {
  try {
    const { childId } = req.params;
    const { days } = req.query;

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const varietyScore = await analyticsService.getFoodVariety(
      childId,
      parseInt(days) || 30
    );

    res.json(varietyScore);
  } catch (error) {
    console.error('Get variety score error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/analytics/engagement/:childId
 * @desc    Get engagement metrics for a child
 * @access  Private
 */
router.get('/engagement/:childId', protect, async (req, res) => {
  try {
    const { childId } = req.params;
    const { days } = req.query;

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const engagement = await analyticsService.getEngagementMetrics(
      childId,
      parseInt(days) || 7
    );

    res.json(engagement);
  } catch (error) {
    console.error('Get engagement metrics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/analytics/trends/:childId
 * @desc    Get consumption trends for a child
 * @access  Private
 */
router.get('/trends/:childId', protect, async (req, res) => {
  try {
    const { childId } = req.params;
    const { days } = req.query;

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const trends = await analyticsService.getConsumptionTrends(
      childId,
      parseInt(days) || 30
    );

    res.json(trends);
  } catch (error) {
    console.error('Get consumption trends error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/analytics/learning/:childId
 * @desc    Get learning progress for a child
 * @access  Private
 */
router.get('/learning/:childId', protect, async (req, res) => {
  try {
    const { childId } = req.params;

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const learningProgress = await analyticsService.getLearningProgress(childId);
    res.json(learningProgress);
  } catch (error) {
    console.error('Get learning progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/analytics/export/:childId
 * @desc    Export analytics data
 * @access  Private
 */
router.get('/export/:childId', protect, async (req, res) => {
  try {
    const { childId } = req.params;
    const { format, timeframe } = req.query;

    // Verify child belongs to user
    const child = await Child.findById(childId);
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    if (child.parentUser.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const exportData = await analyticsService.exportAnalytics(
      childId,
      format || 'json',
      timeframe || 'month'
    );

    // Set appropriate headers for download
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename=analytics-${child.name}-${Date.now()}.csv`
      );
      res.send(exportData);
    } else {
      res.json(exportData);
    }
  } catch (error) {
    console.error('Export analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/analytics/stats
 * @desc    Get overall platform statistics (admin only)
 * @access  Private/Admin
 */
router.get('/stats', protect, async (req, res) => {
  try {
    // Check if user is admin (you'd implement this check)
    // For now, just return basic stats

    const Child = require('../models/Child');
    const Meal = require('../models/Meal');
    const Video = require('../models/Video');

    const [totalChildren, totalMeals, totalVideos] = await Promise.all([
      Child.countDocuments(),
      Meal.countDocuments(),
      Video.countDocuments(),
    ]);

    res.json({
      totalChildren,
      totalMeals,
      totalVideos,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;