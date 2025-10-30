/**
 * Email Service - Send emails using Nodemailer
 * Handles all email notifications for the platform
 */

const nodemailer = require('nodemailer');
const handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');

class EmailService {
  constructor() {
    // Create transporter
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Email templates cache
    this.templates = {};
  }

  /**
   * Load and compile email template
   */
  async loadTemplate(templateName) {
    if (this.templates[templateName]) {
      return this.templates[templateName];
    }

    try {
      const templatePath = path.join(
        __dirname,
        '../templates/emails',
        `${templateName}.hbs`
      );
      const templateContent = await fs.readFile(templatePath, 'utf-8');
      this.templates[templateName] = handlebars.compile(templateContent);
      return this.templates[templateName];
    } catch (error) {
      console.error(`Error loading template ${templateName}:`, error);
      throw error;
    }
  }

  /**
   * Send email
   */
  async sendEmail(to, subject, html) {
    try {
      const info = await this.transporter.sendMail({
        from: `"Plateful" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
      });

      console.log('Email sent:', info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  /**
   * Send welcome email to new users
   */
  async sendWelcomeEmail(user) {
    try {
      const template = await this.loadTemplate('welcome');
      const html = template({
        name: user.name,
        email: user.email,
      });

      return await this.sendEmail(
        user.email,
        'Welcome to Plateful! 🎉',
        html
      );
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw error;
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(user, resetToken) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
      
      const template = await this.loadTemplate('password-reset');
      const html = template({
        name: user.name,
        resetUrl,
        expiryTime: '1 hour',
      });

      return await this.sendEmail(
        user.email,
        'Reset Your Password - Plateful',
        html
      );
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw error;
    }
  }

  /**
   * Send meal reminder email
   */
  async sendMealReminder(user, children) {
    try {
      const template = await this.loadTemplate('meal-reminder');
      const html = template({
        name: user.name,
        children: children.map(c => c.name).join(', '),
        date: new Date().toLocaleDateString(),
      });

      return await this.sendEmail(
        user.email,
        "Don't forget to log today's meals! 🍽️",
        html
      );
    } catch (error) {
      console.error('Error sending meal reminder:', error);
      throw error;
    }
  }

  /**
   * Send weekly progress report
   */
  async sendWeeklyReport(user, childStats) {
    try {
      const template = await this.loadTemplate('weekly-report');
      const html = template({
        name: user.name,
        stats: childStats,
        weekStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        weekEnd: new Date().toLocaleDateString(),
      });

      return await this.sendEmail(
        user.email,
        "Your Child's Weekly Nutrition Report 📊",
        html
      );
    } catch (error) {
      console.error('Error sending weekly report:', error);
      throw error;
    }
  }

  /**
   * Send new video notification
   */
  async sendNewVideoNotification(user, child, videos) {
    try {
      const template = await this.loadTemplate('new-videos');
      const html = template({
        parentName: user.name,
        childName: child.name,
        videoCount: videos.length,
        videos: videos.slice(0, 3), // Show first 3 videos
      });

      return await this.sendEmail(
        user.email,
        `New videos for ${child.name}! 🎥`,
        html
      );
    } catch (error) {
      console.error('Error sending new video notification:', error);
      throw error;
    }
  }

  /**
   * Send badge earned notification
   */
  async sendBadgeEarnedEmail(user, child, badge) {
    try {
      const template = await this.loadTemplate('badge-earned');
      const html = template({
        parentName: user.name,
        childName: child.name,
        badgeName: badge.name,
        badgeDescription: badge.description,
      });

      return await this.sendEmail(
        user.email,
        `${child.name} earned a new badge! 🏅`,
        html
      );
    } catch (error) {
      console.error('Error sending badge earned email:', error);
      throw error;
    }
  }

  /**
   * Send milestone achieved notification
   */
  async sendMilestoneEmail(user, child, milestone) {
    try {
      const template = await this.loadTemplate('milestone');
      const html = template({
        parentName: user.name,
        childName: child.name,
        milestone: milestone.title,
        description: milestone.description,
      });

      return await this.sendEmail(
        user.email,
        `${child.name} reached a milestone! 🎯`,
        html
      );
    } catch (error) {
      console.error('Error sending milestone email:', error);
      throw error;
    }
  }

  /**
   * Send batch emails (for newsletters, announcements)
   */
  async sendBatchEmails(users, subject, html) {
    const results = [];
    
    for (const user of users) {
      try {
        const result = await this.sendEmail(user.email, subject, html);
        results.push({ user: user.email, success: true, messageId: result.messageId });
      } catch (error) {
        results.push({ user: user.email, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Verify SMTP connection
   */
  async verifyConnection() {
    try {
      await this.transporter.verify();
      console.log('SMTP server is ready to send emails');
      return true;
    } catch (error) {
      console.error('SMTP connection error:', error);
      return false;
    }
  }
}

module.exports = new EmailService();