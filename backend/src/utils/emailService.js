const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  // Check if email credentials are configured
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    // Production: Use real SMTP server
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  } else {
    // Development: Use Ethereal Email (fake SMTP service for testing)
    console.log('⚠️  Email credentials not configured. Using test mode.');
    console.log('📧 To configure email, add these to your .env file:');
    console.log('   EMAIL_HOST=smtp.gmail.com');
    console.log('   EMAIL_PORT=587');
    console.log('   EMAIL_SECURE=false');
    console.log('   EMAIL_USER=your-email@gmail.com');
    console.log('   EMAIL_PASS=your-app-password');
    console.log('   EMAIL_FROM=noreply@ethara.ai');
    
    // Return null to indicate test mode
    return null;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, name, resetToken) => {
  try {
    const transporter = createTransporter();
    
    // If no transporter (test mode), just log the token
    if (!transporter) {
      console.log('\n' + '='.repeat(60));
      console.log('📧 PASSWORD RESET EMAIL (TEST MODE)');
      console.log('='.repeat(60));
      console.log(`To: ${email}`);
      console.log(`Name: ${name}`);
      console.log(`Reset Token: ${resetToken}`);
      console.log(`Expires: 15 minutes`);
      console.log('='.repeat(60) + '\n');
      return { success: true, testMode: true };
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Ethara.ai <noreply@ethara.ai>',
      to: email,
      subject: 'Password Reset Request - Ethara.ai Task Tracker',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background-color: #f9f9f9;
              border-radius: 10px;
              padding: 30px;
              border: 1px solid #e0e0e0;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .header h1 {
              color: #4F46E5;
              margin: 0;
            }
            .token-box {
              background-color: #fff;
              border: 2px solid #4F46E5;
              border-radius: 8px;
              padding: 20px;
              text-align: center;
              margin: 30px 0;
            }
            .token {
              font-size: 32px;
              font-weight: bold;
              color: #4F46E5;
              letter-spacing: 5px;
              font-family: 'Courier New', monospace;
            }
            .warning {
              background-color: #FEF3C7;
              border-left: 4px solid #F59E0B;
              padding: 15px;
              margin: 20px 0;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              font-size: 12px;
              color: #666;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Reset Request</h1>
            </div>
            
            <p>Hello <strong>${name}</strong>,</p>
            
            <p>We received a request to reset your password for your Ethara.ai Task Tracker account.</p>
            
            <p>Use the following 6-digit code to reset your password:</p>
            
            <div class="token-box">
              <div class="token">${resetToken}</div>
              <p style="margin: 10px 0 0 0; color: #666;">This code expires in 15 minutes</p>
            </div>
            
            <p>To reset your password:</p>
            <ol>
              <li>Go to the password reset page</li>
              <li>Enter this 6-digit code</li>
              <li>Create your new password</li>
            </ol>
            
            <div class="warning">
              <strong>⚠️ Security Notice:</strong>
              <ul style="margin: 10px 0 0 0;">
                <li>This code is valid for 15 minutes only</li>
                <li>If you didn't request this reset, please ignore this email</li>
                <li>Never share this code with anyone</li>
              </ul>
            </div>
            
            <p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
            
            <div class="footer">
              <p>This is an automated email from Ethara.ai Task Tracker System</p>
              <p>Please do not reply to this email</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Password Reset Request - Ethara.ai Task Tracker

Hello ${name},

We received a request to reset your password for your Ethara.ai Task Tracker account.

Your 6-digit reset code: ${resetToken}

This code expires in 15 minutes.

To reset your password:
1. Go to the password reset page
2. Enter this 6-digit code
3. Create your new password

SECURITY NOTICE:
- This code is valid for 15 minutes only
- If you didn't request this reset, please ignore this email
- Never share this code with anyone

If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.

---
This is an automated email from Ethara.ai Task Tracker System
Please do not reply to this email
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent:', info.messageId);
    
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending password reset email:', error);
    throw error;
  }
};

// Send password reset confirmation email
const sendPasswordResetConfirmation = async (email, name) => {
  try {
    const transporter = createTransporter();
    
    // If no transporter (test mode), just log
    if (!transporter) {
      console.log('\n' + '='.repeat(60));
      console.log('📧 PASSWORD RESET CONFIRMATION (TEST MODE)');
      console.log('='.repeat(60));
      console.log(`To: ${email}`);
      console.log(`Name: ${name}`);
      console.log(`Message: Password was successfully reset`);
      console.log('='.repeat(60) + '\n');
      return { success: true, testMode: true };
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Ethara.ai <noreply@ethara.ai>',
      to: email,
      subject: 'Password Reset Successful - Ethara.ai Task Tracker',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background-color: #f9f9f9;
              border-radius: 10px;
              padding: 30px;
              border: 1px solid #e0e0e0;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .header h1 {
              color: #10B981;
              margin: 0;
            }
            .success-box {
              background-color: #D1FAE5;
              border-left: 4px solid #10B981;
              padding: 15px;
              margin: 20px 0;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              font-size: 12px;
              color: #666;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Password Reset Successful</h1>
            </div>
            
            <p>Hello <strong>${name}</strong>,</p>
            
            <div class="success-box">
              <p style="margin: 0;"><strong>Your password has been successfully reset.</strong></p>
            </div>
            
            <p>You can now login to your Ethara.ai Task Tracker account using your new password.</p>
            
            <p>If you did not make this change, please contact your system administrator immediately.</p>
            
            <div class="footer">
              <p>This is an automated email from Ethara.ai Task Tracker System</p>
              <p>Please do not reply to this email</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Password Reset Successful - Ethara.ai Task Tracker

Hello ${name},

Your password has been successfully reset.

You can now login to your Ethara.ai Task Tracker account using your new password.

If you did not make this change, please contact your system administrator immediately.

---
This is an automated email from Ethara.ai Task Tracker System
Please do not reply to this email
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Password reset confirmation email sent:', info.messageId);
    
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending confirmation email:', error);
    // Don't throw error for confirmation email - password reset already succeeded
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendPasswordResetConfirmation,
};
