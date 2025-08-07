const express = require('express');
const { body, validationResult, param, query } = require('express-validator');
const { models: { User, Link, Share, Subscription } } = require('../config/database');
const { auth, adminAuth, requireEmailVerification, userRateLimit } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const updateProfileValidation = [
  body('firstName')
    .optional()
    .isLength({ min: 1, max: 50 })
    .trim()
    .withMessage('First name must be 1-50 characters'),
  body('lastName')
    .optional()
    .isLength({ min: 1, max: 50 })
    .trim()
    .withMessage('Last name must be 1-50 characters'),
  body('bio')
    .optional()
    .isLength({ max: 500 })
    .trim()
    .withMessage('Bio must be less than 500 characters'),
  body('website')
    .optional()
    .isURL()
    .withMessage('Website must be a valid URL'),
  body('location')
    .optional()
    .isLength({ max: 100 })
    .trim()
    .withMessage('Location must be less than 100 characters')
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must be at least 8 characters with uppercase, lowercase, number, and special character')
];

const userIdValidation = [
  param('userId')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer')
];

// @route   GET /api/users/profile
// @desc    Get current user's profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: {
        exclude: ['password', 'verification_token', 'reset_password_token']
      },
      include: [
        {
          model: Subscription,
          as: 'subscription',
          where: { status: 'active' },
          required: false
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user statistics
    const stats = await getUserStats(user.id);
    
    // Check daily limits
    const canSubmitLinks = await user.canSubmitLinks();
    const dailyLinkLimit = await user.getDailyLinkLimit();

    const userResponse = {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      fullName: user.getFullName(),
      bio: user.bio,
      website: user.website,
      location: user.location,
      status: user.status,
      role: user.role,
      emailVerified: user.email_verified,
      reputationScore: user.reputation_score,
      creditsBalance: user.credits_balance,
      linksSubmittedToday: user.links_submitted_today,
      dailyLinkLimit,
      canSubmitLinks,
      totalLinksSubmitted: user.total_links_submitted,
      totalSharesCompleted: user.total_shares_completed,
      totalSharesReceived: user.total_shares_received,
      lastLogin: user.last_login,
      createdAt: user.created_at,
      subscription: user.subscription,
      stats
    };

    res.json({
      success: true,
      data: { user: userResponse }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching profile'
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, requireEmailVerification, updateProfileValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { firstName, lastName, bio, website, location } = req.body;

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update user profile
    await user.update({
      first_name: firstName !== undefined ? firstName : user.first_name,
      last_name: lastName !== undefined ? lastName : user.last_name,
      bio: bio !== undefined ? bio : user.bio,
      website: website !== undefined ? website : user.website,
      location: location !== undefined ? location : user.location
    });

    // Track analytics
    // await Analytics.track('profile_updated', {
    //   userId: user.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     fields_updated: Object.keys(req.body)
    //   }
    // });

    const userResponse = {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      fullName: user.getFullName(),
      bio: user.bio,
      website: user.website,
      location: user.location,
      updatedAt: user.updated_at
    };

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: userResponse }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating profile'
    });
  }
});

// @route   PUT /api/users/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', auth, requireEmailVerification, changePasswordValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isValidPassword = await user.validatePassword(currentPassword);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    await user.update({ password: newPassword });

    // Track analytics
    // await Analytics.track('password_changed', {
    //   userId: user.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent')
    // });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error changing password'
    });
  }
});

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await getUserStats(req.user.id);
    
    res.json({
      success: true,
      data: { stats }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics'
    });
  }
});

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get recent links submitted by user
    const recentLinks = await Link.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit: 5,
      include: [
        {
          model: Share,
          as: 'shares',
          attributes: ['id', 'verification_status', 'shared_at'],
          limit: 3,
          order: [['shared_at', 'DESC']]
        }
      ]
    });

    // Get recent shares completed by user
    const recentShares = await Share.findAll({
      where: { sharer_user_id: userId },
      order: [['shared_at', 'DESC']],
      limit: 5,
      include: [
        {
          model: Link,
          as: 'link',
          attributes: ['id', 'title', 'original_url'],
          include: [
            {
              model: User,
              as: 'owner',
              attributes: ['id', 'username']
            }
          ]
        }
      ]
    });

    // Get user statistics
    const stats = await getUserStats(userId);
    
    // Get available links to share (excluding user's own links)
    const availableLinks = await Link.getAvailableLinks({
      excludeUserId: userId,
      limit: 10
    });

    res.json({
      success: true,
      data: {
        recentLinks,
        recentShares,
        availableLinks,
        stats
      }
    });

  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard data'
    });
  }
});

// @route   GET /api/users/leaderboard
// @desc    Get user leaderboard
// @access  Public
router.get('/leaderboard', async (req, res) => {
  try {
    const { type = 'reputation', limit = 10, timeframe = 'all' } = req.query;
    
    let orderBy;
    switch (type) {
      case 'reputation':
        orderBy = [['reputation_score', 'DESC']];
        break;
      case 'links':
        orderBy = [['total_links_submitted', 'DESC']];
        break;
      case 'shares':
        orderBy = [['total_shares_completed', 'DESC']];
        break;
      default:
        orderBy = [['reputation_score', 'DESC']];
    }

    const users = await User.findAll({
      where: {
        status: 'active',
        role: { [require('sequelize').Op.ne]: 'admin' }
      },
      attributes: [
        'id', 'username', 'reputation_score', 
        'total_links_submitted', 'total_shares_completed', 
        'total_shares_received', 'created_at'
      ],
      order: orderBy,
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      data: { leaderboard: users }
    });

  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching leaderboard'
    });
  }
});

// @route   GET /api/users/:userId
// @desc    Get public user profile
// @access  Public
router.get('/:userId', userIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
        errors: errors.array()
      });
    }

    const { userId } = req.params;
    
    const user = await User.findByPk(userId, {
      attributes: [
        'id', 'username', 'first_name', 'last_name', 'bio', 
        'website', 'location', 'reputation_score', 
        'total_links_submitted', 'total_shares_completed', 
        'total_shares_received', 'created_at'
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get public statistics
    const stats = await getUserStats(userId, true); // public stats only
    
    const userResponse = {
      id: user.id,
      username: user.username,
      firstName: user.first_name,
      lastName: user.last_name,
      fullName: user.getFullName(),
      bio: user.bio,
      website: user.website,
      location: user.location,
      reputationScore: user.reputation_score,
      totalLinksSubmitted: user.total_links_submitted,
      totalSharesCompleted: user.total_shares_completed,
      totalSharesReceived: user.total_shares_received,
      memberSince: user.created_at,
      stats
    };

    res.json({
      success: true,
      data: { user: userResponse }
    });

  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user profile'
    });
  }
});

// @route   GET /api/users/:userId/links
// @desc    Get user's public links
// @access  Public
router.get('/:userId/links', userIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
        errors: errors.array()
      });
    }

    const { userId } = req.params;
    const { page = 1, limit = 10, status = 'active' } = req.query;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const links = await Link.findAndCountAll({
      where: {
        user_id: userId,
        status: status === 'all' ? { [require('sequelize').Op.ne]: null } : status
      },
      attributes: [
        'id', 'title', 'description', 'original_url', 'target_shares',
        'current_shares', 'verified_shares', 'status', 'priority',
        'created_at', 'expires_at'
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      success: true,
      data: {
        links: links.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(links.count / parseInt(limit)),
          totalItems: links.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user links error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user links'
    });
  }
});

// @route   DELETE /api/users/account
// @desc    Delete user account
// @access  Private
router.delete('/account', auth, requireEmailVerification, async (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required to delete account'
      });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify password
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect password'
      });
    }

    // Track analytics before deletion
    // await Analytics.track('account_deleted', {
    //   userId: user.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     account_age_days: Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24)),
    //     total_links: user.total_links_submitted,
    //     total_shares: user.total_shares_completed
    //   }
    // });

    // Soft delete - update status instead of actually deleting
    await user.update({
      status: 'deleted',
      email: `deleted_${user.id}_${user.email}`,
      username: `deleted_${user.id}_${user.username}`
    });

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting account'
    });
  }
});

// Admin routes

// @route   GET /api/users/admin/all
// @desc    Get all users (admin only)
// @access  Private/Admin
router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, role, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (role) {
      where.role = role;
    }
    
    if (search) {
      where[require('sequelize').Op.or] = [
        { username: { [require('sequelize').Op.like]: `%${search}%` } },
        { email: { [require('sequelize').Op.like]: `%${search}%` } },
        { first_name: { [require('sequelize').Op.like]: `%${search}%` } },
        { last_name: { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }
    
    const users = await User.findAndCountAll({
      where,
      attributes: {
        exclude: ['password', 'verification_token', 'reset_password_token']
      },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      success: true,
      data: {
        users: users.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(users.count / parseInt(limit)),
          totalItems: users.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users'
    });
  }
});

// @route   PUT /api/users/admin/:userId/status
// @desc    Update user status (admin only)
// @access  Private/Admin
router.put('/admin/:userId/status', adminAuth, userIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
        errors: errors.array()
      });
    }

    const { userId } = req.params;
    const { status, reason } = req.body;
    
    const validStatuses = ['active', 'suspended', 'banned', 'deleted'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const oldStatus = user.status;
    await user.updateStatus(status, reason);

    // Track admin action
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'user_status_changed',
    //     target_user_id: userId,
    //     old_status: oldStatus,
    //     new_status: status,
    //     reason
    //   }
    // });

    res.json({
      success: true,
      message: `User status updated to ${status}`,
      data: {
        user: {
          id: user.id,
          username: user.username,
          status: user.status,
          updatedAt: user.updated_at
        }
      }
    });

  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating user status'
    });
  }
});

// Helper function to get user statistics
async function getUserStats(userId, publicOnly = false) {
  try {
    const stats = {
      links: {
        total: 0,
        active: 0,
        completed: 0,
        pending: 0
      },
      shares: {
        completed: 0,
        pending: 0,
        verified: 0,
        rejected: 0
      },
      engagement: {
        averageSharesPerLink: 0,
        completionRate: 0,
        verificationRate: 0
      }
    };

    // Get link statistics
    const linkStats = await Link.findAll({
      where: { user_id: userId },
      attributes: [
        'status',
        [require('sequelize').Sequelize.fn('COUNT', require('sequelize').Sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    linkStats.forEach(stat => {
      stats.links.total += parseInt(stat.count);
      if (stat.status === 'active') stats.links.active = parseInt(stat.count);
      if (stat.status === 'completed') stats.links.completed = parseInt(stat.count);
      if (stat.status === 'pending') stats.links.pending = parseInt(stat.count);
    });

    // Get share statistics
    const shareStats = await Share.findAll({
      where: { sharer_user_id: userId },
      attributes: [
        'verification_status',
        [require('sequelize').Sequelize.fn('COUNT', require('sequelize').Sequelize.col('id')), 'count']
      ],
      group: ['verification_status'],
      raw: true
    });

    shareStats.forEach(stat => {
      if (stat.verification_status === 'verified') stats.shares.verified = parseInt(stat.count);
      if (stat.verification_status === 'pending') stats.shares.pending = parseInt(stat.count);
      if (stat.verification_status === 'rejected') stats.shares.rejected = parseInt(stat.count);
    });

    stats.shares.completed = stats.shares.verified + stats.shares.rejected;

    // Calculate engagement metrics
    if (stats.links.total > 0) {
      const totalShares = await Share.count({
        include: [{
          model: Link,
          as: 'link',
          where: { user_id: userId }
        }]
      });
      stats.engagement.averageSharesPerLink = (totalShares / stats.links.total).toFixed(2);
    }

    if (stats.shares.completed > 0) {
      stats.engagement.verificationRate = ((stats.shares.verified / stats.shares.completed) * 100).toFixed(1);
    }

    if (stats.links.total > 0) {
      stats.engagement.completionRate = ((stats.links.completed / stats.links.total) * 100).toFixed(1);
    }

    return stats;
  } catch (error) {
    console.error('Error getting user stats:', error);
    return null;
  }
}

module.exports = router;
