/**
 * Notification Service - Handle push notifications
 * Supports Firebase Cloud Messaging (FCM) for mobile apps
 */

const admin = require('firebase-admin');
const Notification = require('../models/Notification');

class NotificationService {
  constructor() {
    this.initialized = false;
    this.initializeFirebase();
  }

  /**
   * Initialize Firebase Admin SDK
   */
  initializeFirebase() {
    try {
      if (process.env.FIREBASE_PROJECT_ID) {
        admin.initializeApp({
          credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          }),
        });
        this.initialized = true;
        console.log('Firebase initialized successfully');
      } else {
        console.log('Firebase not configured - push notifications disabled');
      }
    } catch (error) {
      console.error('Firebase initialization error:', error);
      this.initialized = false;
    }
  }

  /**
   * Save notification to database
   */
  async saveNotification(data) {
    try {
      const notification = await Notification.create(data);
      return notification;
    } catch (error) {
      console.error('Error saving notification:', error);
      throw error;
    }
  }

  /**
   * Send push notification to device
   */
  async sendPushNotification(deviceToken, title, body, data = {}) {
    if (!this.initialized) {
      console.log('Firebase not initialized - skipping push notification');
      return null;
    }

    try {
      const message = {
        token: deviceToken,
        notification: {
          title,
          body,
        },
        data: {
          ...data,
          timestamp: new Date().toISOString(),
        },
        android: {
          priority: 'high',
          notification: {
            sound: 'default',
            channelId: 'plateful_notifications',
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      };

      const response = await admin.messaging().send(message);
      console.log('Push notification sent:', response);
      return response;
    } catch (error) {
      console.error('Error sending push notification:', error);
      throw error;
    }
  }

  /**
   * Send notification to multiple devices
   */
  async sendMulticastNotification(deviceTokens, title, body, data = {}) {
    if (!this.initialized) {
      console.log('Firebase not initialized - skipping push notifications');
      return null;
    }

    try {
      const message = {
        tokens: deviceTokens,
        notification: {
          title,
          body,
        },
        data: {
          ...data,
          timestamp: new Date().toISOString(),
        },
      };

      const response = await admin.messaging().sendMulticast(message);
      console.log(`Push notifications sent: ${response.successCount} successful, ${response.failureCount} failed`);
      return response;
    } catch (error) {
      console.error('Error sending multicast notification:', error);
      throw error;
    }
  }

  /**
   * Notify user about new videos
   */
  async notifyNewVideos(user, child, videos) {
    try {
      const title = `New videos for ${child.name}! 🎥`;
      const body = `${videos.length} new video${videos.length > 1 ? 's' : ''} available to watch`;
      
      // Save to database
      await this.saveNotification({
        user: user._id,
        type: 'new_videos',
        title,
        body,
        data: {
          childId: child._id,
          videoIds: videos.map(v => v._id),
        },
        read: false,
      });

      // Send push notification if user has device tokens
      if (user.deviceTokens && user.deviceTokens.length > 0) {
        await this.sendMulticastNotification(
          user.deviceTokens,
          title,
          body,
          {
            type: 'new_videos',
            childId: child._id.toString(),
            screen: 'ChildDashboard',
          }
        );
      }
    } catch (error) {
      console.error('Error notifying new videos:', error);
      throw error;
    }
  }

  /**
   * Notify user about badge earned
   */
  async notifyBadgeEarned(user, child, badge) {
    try {
      const title = `${child.name} earned a badge! 🏅`;
      const body = `Congratulations! ${badge.name} badge unlocked`;
      
      await this.saveNotification({
        user: user._id,
        type: 'badge_earned',
        title,
        body,
        data: {
          childId: child._id,
          badgeId: badge._id,
        },
        read: false,
      });

      if (user.deviceTokens && user.deviceTokens.length > 0) {
        await this.sendMulticastNotification(
          user.deviceTokens,
          title,
          body,
          {
            type: 'badge_earned',
            childId: child._id.toString(),
            badgeId: badge._id.toString(),
            screen: 'ProgressChart',
          }
        );
      }
    } catch (error) {
      console.error('Error notifying badge earned:', error);
      throw error;
    }
  }

  /**
   * Send meal reminder notification
   */
  async sendMealReminder(user) {
    try {
      const title = "Don't forget to log today's meals! 🍽️";
      const body = 'Keep tracking to help your child build healthy eating habits';
      
      await this.saveNotification({
        user: user._id,
        type: 'meal_reminder',
        title,
        body,
        read: false,
      });

      if (user.deviceTokens && user.deviceTokens.length > 0) {
        await this.sendMulticastNotification(
          user.deviceTokens,
          title,
          body,
          {
            type: 'meal_reminder',
            screen: 'MealLogger',
          }
        );
      }
    } catch (error) {
      console.error('Error sending meal reminder:', error);
      throw error;
    }
  }

  /**
   * Notify about quiz completion
   */
  async notifyQuizCompleted(user, child, quizResult) {
    try {
      const title = `${child.name} completed a quiz! 🎮`;
      const body = `Scored ${quizResult.percentage}% and earned ${quizResult.stickersEarned} stickers!`;
      
      await this.saveNotification({
        user: user._id,
        type: 'quiz_completed',
        title,
        body,
        data: {
          childId: child._id,
          quizResultId: quizResult._id,
          score: quizResult.percentage,
          stickers: quizResult.stickersEarned,
        },
        read: false,
      });

      if (user.deviceTokens && user.deviceTokens.length > 0) {
        await this.sendMulticastNotification(
          user.deviceTokens,
          title,
          body,
          {
            type: 'quiz_completed',
            childId: child._id.toString(),
            screen: 'ProgressChart',
          }
        );
      }
    } catch (error) {
      console.error('Error notifying quiz completion:', error);
      throw error;
    }
  }

  /**
   * Send weekly progress notification
   */
  async sendWeeklyProgress(user, stats) {
    try {
      const title = 'Your Weekly Progress Report 📊';
      const body = `${stats.mealsLogged} meals logged, ${stats.videosWatched} videos watched this week!`;
      
      await this.saveNotification({
        user: user._id,
        type: 'weekly_report',
        title,
        body,
        data: stats,
        read: false,
      });

      if (user.deviceTokens && user.deviceTokens.length > 0) {
        await this.sendMulticastNotification(
          user.deviceTokens,
          title,
          body,
          {
            type: 'weekly_report',
            screen: 'Reports',
          }
        );
      }
    } catch (error) {
      console.error('Error sending weekly progress:', error);
      throw error;
    }
  }

  /**
   * Get user notifications
   */
  async getUserNotifications(userId, options = {}) {
    try {
      const {
        limit = 50,
        skip = 0,
        unreadOnly = false,
      } = options;

      const query = { user: userId };
      if (unreadOnly) {
        query.read = false;
      }

      const notifications = await Notification.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip);

      const unreadCount = await Notification.countDocuments({
        user: userId,
        read: false,
      });

      return {
        notifications,
        unreadCount,
      };
    } catch (error) {
      console.error('Error getting notifications:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId, userId) {
    try {
      const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, user: userId },
        { read: true, readAt: new Date() },
        { new: true }
      );
      return notification;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId) {
    try {
      const result = await Notification.updateMany(
        { user: userId, read: false },
        { read: true, readAt: new Date() }
      );
      return result;
    } catch (error) {
      console.error('Error marking all as read:', error);
      throw error;
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId, userId) {
    try {
      await Notification.findOneAndDelete({
        _id: notificationId,
        user: userId,
      });
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  /**
   * Subscribe device token
   */
  async subscribeDevice(userId, deviceToken) {
    try {
      const User = require('../models/User');
      await User.findByIdAndUpdate(userId, {
        $addToSet: { deviceTokens: deviceToken },
      });
      console.log('Device token subscribed:', deviceToken);
    } catch (error) {
      console.error('Error subscribing device:', error);
      throw error;
    }
  }

  /**
   * Unsubscribe device token
   */
  async unsubscribeDevice(userId, deviceToken) {
    try {
      const User = require('../models/User');
      await User.findByIdAndUpdate(userId, {
        $pull: { deviceTokens: deviceToken },
      });
      console.log('Device token unsubscribed:', deviceToken);
    } catch (error) {
      console.error('Error unsubscribing device:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();