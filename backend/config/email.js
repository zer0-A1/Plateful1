/**
 * Email Configuration
 * Nodemailer setup for sending emails
 */

const nodemailer = require('nodemailer');

/**
 * Create email transporter
 */
const createTransporter = () => {
  // Check if email is configured
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️  Email not configured. Email notifications will not be sent.');
    return null;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false, // Allow self-signed certificates (for development)
      },
    });

    // Verify connection
    transporter.verify((error, success) => {
      if (error) {
        console.error('❌ Email configuration error:', error.message);
      } else {
        console.log('✅ Email server is ready to send messages');
      }
    });

    return transporter;
  } catch (error) {
    console.error('❌ Failed to create email transporter:', error.message);
    return null;
  }
};

/**
 * Email templates
 */
const emailTemplates = {
  /**
   * Welcome email template
   */
  welcome: (userName) => ({
    subject: '🎉 Welcome to Plateful!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #FF6B6B;">🍽️ Welcome to Plateful!</h1>
        </div>
        
        <p>Hi ${userName},</p>
        
        <p>Thank you for joining Plateful! We're excited to help you guide your child toward healthy eating habits.</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Getting Started:</h3>
          <ul style="line-height: 1.8;">
            <li>📝 Create your child's profile</li>
            <li>🍎 Start logging meals</li>
            <li>🎥 Watch educational videos together</li>
            <li>🎮 Complete fun quizzes</li>
            <li>🏆 Earn badges and stickers!</li>
          </ul>
        </div>
        
        <p>If you have any questions, feel free to reach out to us.</p>
        
        <p style="margin-top: 30px;">
          Best regards,<br>
          <strong>The Plateful Team</strong>
        </p>
        
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
        
        <p style="font-size: 12px; color: #888; text-align: center;">
          This email was sent to you because you signed up for Plateful.<br>
          If you didn't create this account, please ignore this email.
        </p>
      </div>
    `,
    text: `
      Welcome to Plateful!
      
      Hi ${userName},
      
      Thank you for joining Plateful! We're excited to help you guide your child toward healthy eating habits.
      
      Getting Started:
      - Create your child's profile
      - Start logging meals
      - Watch educational videos together
      - Complete fun quizzes
      - Earn badges and stickers!
      
      Best regards,
      The Plateful Team
    `,
  }),

  /**
   * Password reset email template
   */
  resetPassword: (userName, resetUrl) => ({
    subject: '🔐 Reset Your Plateful Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #FF6B6B;">Password Reset Request</h2>
        
        <p>Hi ${userName},</p>
        
        <p>You requested to reset your password. Click the button below to create a new password:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background-color: #FF6B6B; color: white; padding: 12px 30px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Reset Password
          </a>
        </div>
        
        <p>Or copy and paste this link into your browser:</p>
        <p style="background-color: #f8f9fa; padding: 10px; word-break: break-all; font-size: 12px;">
          ${resetUrl}
        </p>
        
        <p style="color: #888; font-size: 14px; margin-top: 30px;">
          <strong>Note:</strong> This link will expire in 1 hour for security reasons.
        </p>
        
        <p style="color: #888; font-size: 14px;">
          If you didn't request a password reset, please ignore this email. Your password will remain unchanged.
        </p>
        
        <p style="margin-top: 30px;">
          Best regards,<br>
          <strong>The Plateful Team</strong>
        </p>
      </div>
    `,
    text: `
      Password Reset Request
      
      Hi ${userName},
      
      You requested to reset your password. Click the link below to create a new password:
      
      ${resetUrl}
      
      This link will expire in 1 hour for security reasons.
      
      If you didn't request a password reset, please ignore this email.
      
      Best regards,
      The Plateful Team
    `,
  }),

  /**
   * Meal logged notification
   */
  mealLogged: (userName, childName, mealType) => ({
    subject: `🍽️ ${childName}'s ${mealType} logged!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #4CAF50;">Great job logging ${childName}'s meal! 🎉</h2>
        
        <p>Hi ${userName},</p>
        
        <p>You've successfully logged ${childName}'s ${mealType}. Keep up the great work tracking your child's nutrition!</p>
        
        <div style="background-color: #e8f5e9; padding: 15px; border-radius: 10px; margin: 20px 0;">
          <p style="margin: 0;"><strong>💡 Tip:</strong> Have ${childName} watch an educational video related to today's meal!</p>
        </div>
        
        <p style="margin-top: 30px;">
          Best regards,<br>
          <strong>The Plateful Team</strong>
        </p>
      </div>
    `,
    text: `
      Great job logging ${childName}'s meal!
      
      Hi ${userName},
      
      You've successfully logged ${childName}'s ${mealType}.
      
      Tip: Have ${childName} watch an educational video related to today's meal!
      
      Best regards,
      The Plateful Team
    `,
  }),

  /**
   * Achievement unlocked notification
   */
  achievementUnlocked: (userName, childName, badgeName) => ({
    subject: `🏆 ${childName} unlocked: ${badgeName}!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #FFD700; font-size: 48px; margin: 0;">🏆</h1>
          <h2 style="color: #FF6B6B; margin: 10px 0;">Achievement Unlocked!</h2>
        </div>
        
        <p>Hi ${userName},</p>
        
        <p>Exciting news! ${childName} has unlocked the <strong>${badgeName}</strong> badge!</p>
        
        <div style="background-color: #fff9e6; padding: 20px; border-radius: 10px; 
                    margin: 20px 0; text-align: center; border: 2px solid #FFD700;">
          <h3 style="margin: 0; color: #FF6B6B;">${badgeName}</h3>
          <p style="margin: 10px 0 0 0; color: #666;">Keep up the amazing progress!</p>
        </div>
        
        <p>Celebrate this achievement together and keep building healthy eating habits!</p>
        
        <p style="margin-top: 30px;">
          Best regards,<br>
          <strong>The Plateful Team</strong>
        </p>
      </div>
    `,
    text: `
      Achievement Unlocked!
      
      Hi ${userName},
      
      Exciting news! ${childName} has unlocked the ${badgeName} badge!
      
      Keep up the amazing progress!
      
      Best regards,
      The Plateful Team
    `,
  }),

  /**
   * Weekly progress report
   */
  weeklyReport: (userName, childName, stats) => ({
    subject: `📊 ${childName}'s Weekly Progress Report`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #FF6B6B;">📊 Weekly Progress Report</h2>
        
        <p>Hi ${userName},</p>
        
        <p>Here's ${childName}'s progress for this week:</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
          <h3 style="margin-top: 0;">This Week's Highlights:</h3>
          <ul style="line-height: 2;">
            <li>🍽️ Meals logged: <strong>${stats.mealsLogged || 0}</strong></li>
            <li>🎥 Videos watched: <strong>${stats.videosWatched || 0}</strong></li>
            <li>🎮 Quizzes completed: <strong>${stats.quizzesCompleted || 0}</strong></li>
            <li>🏆 New badges: <strong>${stats.newBadges || 0}</strong></li>
          </ul>
        </div>
        
        <p>Keep up the fantastic work! Consistency is key to building healthy habits.</p>
        
        <p style="margin-top: 30px;">
          Best regards,<br>
          <strong>The Plateful Team</strong>
        </p>
      </div>
    `,
    text: `
      Weekly Progress Report
      
      Hi ${userName},
      
      Here's ${childName}'s progress for this week:
      
      - Meals logged: ${stats.mealsLogged || 0}
      - Videos watched: ${stats.videosWatched || 0}
      - Quizzes completed: ${stats.quizzesCompleted || 0}
      - New badges: ${stats.newBadges || 0}
      
      Keep up the fantastic work!
      
      Best regards,
      The Plateful Team
    `,
  }),
};

/**
 * Send email function
 */
const sendEmail = async (to, template) => {
  const transporter = createTransporter();

  // If no transporter (email not configured), skip sending
  if (!transporter) {
    console.log('📧 Email would be sent to:', to);
    console.log('📧 Subject:', template.subject);
    return { success: false, message: 'Email not configured' };
  }

  try {
    const mailOptions = {
      from: `"Plateful" <${process.env.SMTP_USER}>`,
      to,
      subject: template.subject,
      text: template.text,
      html: template.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  createTransporter,
  emailTemplates,
  sendEmail,
};