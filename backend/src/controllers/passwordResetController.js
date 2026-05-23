const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const { sendPasswordResetEmail, sendPasswordResetConfirmation } = require('../utils/emailService');

const prisma = new PrismaClient();

// In-memory storage for reset tokens (in production, use Redis or database)
const resetTokens = new Map();

// Validation rules
const requestResetValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
];

const resetPasswordValidation = [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),
];

// Request password reset
const requestPasswordReset = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { email } = req.body;

    // Find user
    const user = await prisma.user.findUnique({ 
      where: { email },
      select: { id: true, email: true, role: true, name: true, status: true }
    });

    // Always return success message (security: don't reveal if email exists)
    if (!user) {
      return res.json({ 
        message: 'If an account exists with this email, a password reset token has been generated.',
        success: true
      });
    }

    // Only allow HR, QL, and INTERN to reset password
    if (user.role === 'ADMIN') {
      return res.status(403).json({ 
        error: 'Admin accounts cannot use password reset. Please contact system administrator.' 
      });
    }

    // Check if user is approved
    if (user.status !== 'APPROVED') {
      return res.status(403).json({ 
        error: 'Your account is pending approval. Please wait for approval before resetting password.' 
      });
    }

    // Generate reset token (6-digit code)
    const resetToken = crypto.randomInt(100000, 999999).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes

    // Store token
    resetTokens.set(resetToken, {
      userId: user.id,
      email: user.email,
      expiresAt,
    });

    // Send email with reset token
    try {
      await sendPasswordResetEmail(user.email, user.name, resetToken);
      console.log(`✅ Password reset email sent to ${email}`);
    } catch (emailError) {
      console.error('❌ Failed to send email:', emailError);
      // Continue anyway - token is still valid
    }

    res.json({ 
      message: 'A password reset code has been sent to your email address. Please check your inbox.',
      success: true,
      expiresIn: '15 minutes'
    });

  } catch (error) {
    console.error('Request password reset error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Reset password with token
const resetPassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { token, newPassword } = req.body;

    // Verify token exists
    const tokenData = resetTokens.get(token);
    if (!tokenData) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    // Check if token expired
    if (Date.now() > tokenData.expiresAt) {
      resetTokens.delete(token);
      return res.status(400).json({ error: 'Reset token has expired. Please request a new one.' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Get user info for confirmation email
    const user = await prisma.user.findUnique({
      where: { id: tokenData.userId },
      select: { name: true, email: true }
    });

    // Update user password
    await prisma.user.update({
      where: { id: tokenData.userId },
      data: { password: hashedPassword }
    });

    // Delete used token
    resetTokens.delete(token);

    // Send confirmation email
    try {
      await sendPasswordResetConfirmation(user.email, user.name);
      console.log(`✅ Password reset confirmation sent to ${user.email}`);
    } catch (emailError) {
      console.error('❌ Failed to send confirmation email:', emailError);
      // Don't fail the request - password was already reset
    }

    res.json({ 
      message: 'Password reset successful. You can now login with your new password.',
      success: true
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Verify reset token (optional - for UI validation)
const verifyResetToken = async (req, res) => {
  try {
    const { token } = req.params;

    const tokenData = resetTokens.get(token);
    if (!tokenData) {
      return res.status(400).json({ valid: false, error: 'Invalid token' });
    }

    if (Date.now() > tokenData.expiresAt) {
      resetTokens.delete(token);
      return res.status(400).json({ valid: false, error: 'Token expired' });
    }

    res.json({ 
      valid: true,
      email: tokenData.email,
      expiresIn: Math.floor((tokenData.expiresAt - Date.now()) / 1000) // seconds
    });

  } catch (error) {
    console.error('Verify reset token error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Clean up expired tokens (run periodically)
const cleanupExpiredTokens = () => {
  const now = Date.now();
  for (const [token, data] of resetTokens.entries()) {
    if (now > data.expiresAt) {
      resetTokens.delete(token);
    }
  }
};

// Run cleanup every 5 minutes
setInterval(cleanupExpiredTokens, 5 * 60 * 1000);

module.exports = {
  requestPasswordReset,
  resetPassword,
  verifyResetToken,
  requestResetValidation,
  resetPasswordValidation,
};
