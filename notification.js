/**
 * Notification Routes
 * API endpoints for push and in-app notifications
 */

const express = require('express');
const router = express.Router();
const notificationService = require('../services/notificationService');
const { protect } = require('../middleware/auth');

/**
 * @route   GET /api/notifications
 * @desc    Get user notifications
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const result = await notificationService.getUserNotifications(req.user.id);
    res.json(result);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/notifications/:id/read
 * @desc    Mark notification as read
 * @access  Private
 */
router.post('/:id/read', protect, async (req, res) => {
  try {
    const notification = await notificationService.markAsRead(
      req.params.id,
      req.user.id
    );
    res.json(notification);
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/notifications/read-all
 * @desc    Mark all notifications as read
 * @access  Private
 */
router.post('/read-all', protect, async (req, res) => {
  try {
    await notificationService.markAllAsRead(req.user.id);
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   DELETE /api/notifications/:id
 * @desc    Delete a notification
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    await notificationService.deleteNotification(req.params.id, req.user.id);
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/notifications/subscribe
 * @desc    Subscribe device for push notifications
 * @access  Private
 */
router.post('/subscribe', protect, async (req, res) => {
  try {
    const { deviceToken, platform } = req.body;

    if (!deviceToken) {
      return res.status(400).json({ message: 'Device token is required' });
    }

    await notificationService.subscribeDevice(req.user.id, deviceToken, platform);
    res.json({ message: 'Device subscribed successfully' });
  } catch (error) {
    console.error('Subscribe device error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/notifications/unsubscribe
 * @desc    Unsubscribe device from push notifications
 * @access  Private
 */
router.post('/unsubscribe', protect, async (req, res) => {
  try {
    const { deviceToken } = req.body;

    if (!deviceToken) {
      return res.status(400).json({ message: 'Device token is required' });
    }

    await notificationService.unsubscribeDevice(req.user.id, deviceToken);
    res.json({ message: 'Device unsubscribed successfully' });
  } catch (error) {
    console.error('Unsubscribe device error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/notifications/test
 * @desc    Send test notification (development only)
 * @access  Private
 */
router.post('/test', protect, async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ message: 'Not available in production' });
    }

    const { title, body, data } = req.body;

    await notificationService.sendCustomNotification(
      req.user.id,
      title || 'Test Notification',
      body || 'This is a test notification',
      data || {}
    );

    res.json({ message: 'Test notification sent' });
  } catch (error) {
    console.error('Test notification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;