const express = require('express');
const { body, validationResult, param, query } = require('express-validator');
const { models: { Link, Share, User } } = require('../config/database');
const { auth, adminAuth, requireEmailVerification, userRateLimit } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const createLinkValidation = [
  body('title')
    .isLength({ min: 5, max: 200 })
    .trim()
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .trim()
    .withMessage('Description must be less than 1000 characters'),
  body('originalUrl')
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Please provide a valid Facebook post URL')
    .custom((value) => {
      // Check if it's a Facebook URL
      const facebookDomains = ['facebook.com', 'fb.com', 'm.facebook.com', 'www.facebook.com'];
      const url = new URL(value);
      if (!facebookDomains.includes(url.hostname)) {
        throw new Error('URL must be from Facebook');
      }
      return true;
    }),
  body('targetShares')
    .isInt({ min: 1, max: 1000 })
    .withMessage('Target shares must be between 1 and 1000'),
  body('category')
    .optional()
    .isIn(['general', 'business', 'entertainment', 'technology', 'health', 'sports', 'news', 'education'])
    .withMessage('Invalid category'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Tags must be an array with maximum 10 items'),
  body('expiresIn')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Expiration must be between 1 and 30 days')
];

const updateLinkValidation = [
  body('title')
    .optional()
    .isLength({ min: 5, max: 200 })
    .trim()
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .trim()
    .withMessage('Description must be less than 1000 characters'),
  body('targetShares')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Target shares must be between 1 and 1000'),
  body('category')
    .optional()
    .isIn(['general', 'business', 'entertainment', 'technology', 'health', 'sports', 'news', 'education'])
    .withMessage('Invalid category'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Tags must be an array with maximum 10 items')
];

const linkIdValidation = [
  param('linkId')
    .isInt({ min: 1 })
    .withMessage('Link ID must be a positive integer')
];

// @route   POST /api/links
// @desc    Create a new link
// @access  Private
router.post('/', auth, requireEmailVerification, userRateLimit(50, 15 * 60 * 1000), createLinkValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, originalUrl, targetShares, category, tags, expiresIn } = req.body;
    const userId = req.user.id;

    // Check if user can submit links
    const user = await User.findByPk(userId);
    const canSubmit = await user.canSubmitLinks();
    
    if (!canSubmit) {
      const dailyLimit = await user.getDailyLinkLimit();
      return res.status(429).json({
        success: false,
        message: `Daily link submission limit reached (${dailyLimit} links per day)`,
        code: 'DAILY_LIMIT_EXCEEDED'
      });
    }

    // Check for duplicate URLs
    const existingLink = await Link.findOne({
      where: {
        original_url: originalUrl,
        user_id: userId,
        status: { [require('sequelize').Op.in]: ['active', 'pending'] }
      }
    });

    if (existingLink) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted this URL',
        data: { existingLinkId: existingLink.id }
      });
    }

    // Generate UTM parameters
    const utmSource = 'linkshare';
    const utmMedium = 'social';
    const utmCampaign = `link_${Date.now()}`;
    const utmContent = `user_${userId}`;

    // Calculate expiration date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (expiresIn || 7)); // Default 7 days

    // Create the link
    const link = await Link.create({
      user_id: userId,
      title,
      description,
      original_url: originalUrl,
      target_shares: targetShares,
      category: category || 'general',
      tags: tags || [],
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      utm_content: utmContent,
      expires_at: expiresAt,
      status: 'pending' // Will be reviewed before activation
    });

    // Update user's daily count
    await user.increment('links_submitted_today');
    await user.incrementLinksSubmitted();

    // Track analytics
    // await Analytics.track('link_submission', {
    //   userId,
    //   linkId: link.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     target_shares: targetShares,
    //     category,
    //     has_description: !!description,
    //     tags_count: tags ? tags.length : 0,
    //     expires_in_days: expiresIn || 7
    //   }
    // });

    const linkResponse = {
      id: link.id,
      title: link.title,
      description: link.description,
      originalUrl: link.original_url,
      trackedUrl: link.getTrackedUrl(),
      targetShares: link.target_shares,
      currentShares: link.current_shares,
      verifiedShares: link.verified_shares,
      category: link.category,
      tags: link.tags,
      status: link.status,
      priority: link.priority,
      createdAt: link.created_at,
      expiresAt: link.expires_at
    };

    res.status(201).json({
      success: true,
      message: 'Link submitted successfully and is pending review',
      data: { link: linkResponse }
    });

  } catch (error) {
    console.error('Create link error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating link'
    });
  }
});

// @route   GET /api/links
// @desc    Get links (available for sharing or user's own links)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      type = 'available', // 'available', 'my-links', 'my-shares'
      page = 1, 
      limit = 20, 
      category, 
      status, 
      search,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const userId = req.user.id;

    let where = {};
    let include = [];
    let order = [[sortBy, sortOrder]];

    switch (type) {
      case 'available':
        // Links available for sharing (not user's own, active status)
        where = {
          user_id: { [require('sequelize').Op.ne]: userId },
          status: 'active',
          expires_at: { [require('sequelize').Op.gt]: new Date() },
          current_shares: { [require('sequelize').Op.lt]: require('sequelize').Sequelize.col('target_shares') }
        };
        
        // Exclude links already shared by this user
        const userSharedLinkIds = await Share.findAll({
          where: { sharer_user_id: userId },
          attributes: ['link_id'],
          raw: true
        }).then(shares => shares.map(s => s.link_id));
        
        if (userSharedLinkIds.length > 0) {
          where.id = { [require('sequelize').Op.notIn]: userSharedLinkIds };
        }
        
        include = [{
          model: User,
          as: 'owner',
          attributes: ['id', 'username', 'reputation_score']
        }];
        break;

      case 'my-links':
        // User's own submitted links
        where = { user_id: userId };
        if (status) where.status = status;
        
        include = [{
          model: Share,
          as: 'shares',
          attributes: ['id', 'verification_status', 'shared_at'],
          include: [{
            model: User,
            as: 'sharer',
            attributes: ['id', 'username']
          }]
        }];
        break;

      case 'my-shares':
        // Links that user has shared
        const userShares = await Share.findAll({
          where: { sharer_user_id: userId },
          include: [{
            model: Link,
            as: 'link',
            include: [{
              model: User,
              as: 'owner',
              attributes: ['id', 'username']
            }]
          }],
          order: [['shared_at', 'DESC']],
          limit: parseInt(limit),
          offset
        });

        const totalShares = await Share.count({
          where: { sharer_user_id: userId }
        });

        return res.json({
          success: true,
          data: {
            shares: userShares,
            pagination: {
              currentPage: parseInt(page),
              totalPages: Math.ceil(totalShares / parseInt(limit)),
              totalItems: totalShares,
              itemsPerPage: parseInt(limit)
            }
          }
        });
    }

    // Apply filters
    if (category) {
      where.category = category;
    }

    if (search) {
      where[require('sequelize').Op.or] = [
        { title: { [require('sequelize').Op.like]: `%${search}%` } },
        { description: { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }

    const links = await Link.findAndCountAll({
      where,
      include,
      order,
      limit: parseInt(limit),
      offset
    });

    // Add progress and sharing info to each link
    const linksWithProgress = links.rows.map(link => {
      const linkData = link.toJSON();
      return {
        ...linkData,
        progress: link.getProgress(),
        isCompleted: link.isCompleted(),
        isExpired: link.isExpired(),
        trackedUrl: type === 'available' ? link.getTrackedUrl(userId) : link.getTrackedUrl()
      };
    });

    res.json({
      success: true,
      data: {
        links: linksWithProgress,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(links.count / parseInt(limit)),
          totalItems: links.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get links error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching links'
    });
  }
});

// @route   GET /api/links/:linkId
// @desc    Get a specific link
// @access  Private
router.get('/:linkId', auth, linkIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid link ID',
        errors: errors.array()
      });
    }

    const { linkId } = req.params;
    const userId = req.user.id;

    const link = await Link.findByPk(linkId, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'username', 'reputation_score']
        },
        {
          model: Share,
          as: 'shares',
          include: [{
            model: User,
            as: 'sharer',
            attributes: ['id', 'username', 'reputation_score']
          }],
          order: [['shared_at', 'DESC']]
        }
      ]
    });

    if (!link) {
      return res.status(404).json({
        success: false,
        message: 'Link not found'
      });
    }

    // Check if user can view this link
    const isOwner = link.user_id === userId;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    
    if (!isOwner && !isAdmin && link.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if user has already shared this link
    const userShare = await Share.findOne({
      where: {
        link_id: linkId,
        sharer_user_id: userId
      }
    });

    const linkResponse = {
      ...link.toJSON(),
      progress: link.getProgress(),
      isCompleted: link.isCompleted(),
      isExpired: link.isExpired(),
      trackedUrl: link.getTrackedUrl(userId),
      userHasShared: !!userShare,
      userShare: userShare || null,
      canShare: !isOwner && !userShare && link.status === 'active' && !link.isExpired() && !link.isCompleted()
    };

    res.json({
      success: true,
      data: { link: linkResponse }
    });

  } catch (error) {
    console.error('Get link error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching link'
    });
  }
});

// @route   PUT /api/links/:linkId
// @desc    Update a link
// @access  Private
router.put('/:linkId', auth, requireEmailVerification, linkIdValidation, updateLinkValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { linkId } = req.params;
    const { title, description, targetShares, category, tags } = req.body;
    const userId = req.user.id;

    const link = await Link.findByPk(linkId);
    if (!link) {
      return res.status(404).json({
        success: false,
        message: 'Link not found'
      });
    }

    // Check ownership
    const isOwner = link.user_id === userId;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own links.'
      });
    }

    // Check if link can be edited
    if (link.status === 'completed' || link.isExpired()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot edit completed or expired links'
      });
    }

    // Update link
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (targetShares !== undefined) updateData.target_shares = targetShares;
    if (category !== undefined) updateData.category = category;
    if (tags !== undefined) updateData.tags = tags;

    await link.update(updateData);

    // Track analytics
    // await Analytics.track('link_updated', {
    //   userId,
    //   linkId: link.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     fields_updated: Object.keys(updateData),
    //     is_admin_edit: !isOwner
    //   }
    // });

    const linkResponse = {
      id: link.id,
      title: link.title,
      description: link.description,
      originalUrl: link.original_url,
      targetShares: link.target_shares,
      currentShares: link.current_shares,
      category: link.category,
      tags: link.tags,
      status: link.status,
      updatedAt: link.updated_at
    };

    res.json({
      success: true,
      message: 'Link updated successfully',
      data: { link: linkResponse }
    });

  } catch (error) {
    console.error('Update link error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating link'
    });
  }
});

// @route   DELETE /api/links/:linkId
// @desc    Delete a link
// @access  Private
router.delete('/:linkId', auth, requireEmailVerification, linkIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid link ID',
        errors: errors.array()
      });
    }

    const { linkId } = req.params;
    const userId = req.user.id;

    const link = await Link.findByPk(linkId);
    if (!link) {
      return res.status(404).json({
        success: false,
        message: 'Link not found'
      });
    }

    // Check ownership
    const isOwner = link.user_id === userId;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own links.'
      });
    }

    // Check if link has shares
    const shareCount = await Share.count({ where: { link_id: linkId } });
    
    if (shareCount > 0 && !isAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete link that has been shared. Contact admin if needed.'
      });
    }

    // Soft delete - update status instead of actually deleting
    await link.updateStatus('deleted', `Deleted by ${isOwner ? 'owner' : 'admin'}`);

    // Track analytics
    // await Analytics.track('link_deleted', {
    //   userId,
    //   linkId: link.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     had_shares: shareCount > 0,
    //     share_count: shareCount,
    //     is_admin_delete: !isOwner
    //   }
    // });

    res.json({
      success: true,
      message: 'Link deleted successfully'
    });

  } catch (error) {
    console.error('Delete link error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting link'
    });
  }
});

// @route   POST /api/links/:linkId/share
// @desc    Share a link (create share record)
// @access  Private
router.post('/:linkId/share', auth, requireEmailVerification, userRateLimit(100, 15 * 60 * 1000), linkIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid link ID',
        errors: errors.array()
      });
    }

    const { linkId } = req.params;
    const userId = req.user.id;
    const { shareType = 'post', audienceType = 'public' } = req.body;

    const link = await Link.findByPk(linkId);
    if (!link) {
      return res.status(404).json({
        success: false,
        message: 'Link not found'
      });
    }

    // Validation checks
    if (link.user_id === userId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot share your own links'
      });
    }

    if (link.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This link is not available for sharing'
      });
    }

    if (link.isExpired()) {
      return res.status(400).json({
        success: false,
        message: 'This link has expired'
      });
    }

    if (link.isCompleted()) {
      return res.status(400).json({
        success: false,
        message: 'This link has reached its target shares'
      });
    }

    // Check if user has already shared this link
    const existingShare = await Share.findOne({
      where: {
        link_id: linkId,
        sharer_user_id: userId
      }
    });

    if (existingShare) {
      return res.status(400).json({
        success: false,
        message: 'You have already shared this link',
        data: { shareId: existingShare.id }
      });
    }

    // Create share record
    const share = await Share.create({
      link_id: linkId,
      sharer_user_id: userId,
      verification_method: 'utm_tracking',
      verification_status: 'pending',
      share_type: shareType,
      audience_type: audienceType,
      verification_data: {
        clicks: 0,
        unique_clicks: 0,
        first_click_at: null,
        last_click_at: null,
        user_agent: req.get('User-Agent'),
        ip_address: req.ip
      }
    });

    // Track analytics
    // await Analytics.track('link_share', {
    //   userId,
    //   linkId,
    //   shareId: share.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     share_type: shareType,
    //     audience_type: audienceType,
    //     verification_method: 'utm_tracking'
    //   }
    // });

    const shareResponse = {
      id: share.id,
      linkId: share.link_id,
      verificationStatus: share.verification_status,
      trackedUrl: link.getTrackedUrl(userId, share.id),
      sharedAt: share.shared_at,
      expiresAt: share.expires_at,
      creditsEarned: share.credits_earned,
      shareType: share.share_type,
      audienceType: share.audience_type
    };

    res.status(201).json({
      success: true,
      message: 'Share created successfully. Use the tracked URL to share on Facebook.',
      data: { share: shareResponse }
    });

  } catch (error) {
    console.error('Share link error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating share'
    });
  }
});

// @route   GET /api/links/:linkId/shares
// @desc    Get shares for a link
// @access  Private
router.get('/:linkId/shares', auth, linkIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid link ID',
        errors: errors.array()
      });
    }

    const { linkId } = req.params;
    const { page = 1, limit = 20, status } = req.query;
    const userId = req.user.id;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const link = await Link.findByPk(linkId);
    if (!link) {
      return res.status(404).json({
        success: false,
        message: 'Link not found'
      });
    }

    // Check if user can view shares
    const isOwner = link.user_id === userId;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view shares for your own links.'
      });
    }

    const where = { link_id: linkId };
    if (status) {
      where.verification_status = status;
    }

    const shares = await Share.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'sharer',
        attributes: ['id', 'username', 'reputation_score']
      }],
      order: [['shared_at', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      success: true,
      data: {
        shares: shares.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(shares.count / parseInt(limit)),
          totalItems: shares.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get link shares error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching shares'
    });
  }
});

// @route   GET /api/links/categories
// @desc    Get available categories
// @access  Public
router.get('/meta/categories', async (req, res) => {
  try {
    const categories = [
      { value: 'general', label: 'General', description: 'General content and miscellaneous posts' },
      { value: 'business', label: 'Business', description: 'Business, entrepreneurship, and professional content' },
      { value: 'entertainment', label: 'Entertainment', description: 'Movies, music, games, and entertainment' },
      { value: 'technology', label: 'Technology', description: 'Tech news, gadgets, and innovation' },
      { value: 'health', label: 'Health & Fitness', description: 'Health tips, fitness, and wellness' },
      { value: 'sports', label: 'Sports', description: 'Sports news, events, and activities' },
      { value: 'news', label: 'News', description: 'Current events and news articles' },
      { value: 'education', label: 'Education', description: 'Educational content and learning resources' }
    ];

    res.json({
      success: true,
      data: { categories }
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching categories'
    });
  }
});

// Admin routes

// @route   PUT /api/links/:linkId/status
// @desc    Update link status (admin only)
// @access  Private/Admin
router.put('/:linkId/status', adminAuth, linkIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid link ID',
        errors: errors.array()
      });
    }

    const { linkId } = req.params;
    const { status, reason } = req.body;
    
    const validStatuses = ['pending', 'active', 'paused', 'completed', 'blocked', 'deleted'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    const link = await Link.findByPk(linkId);
    if (!link) {
      return res.status(404).json({
        success: false,
        message: 'Link not found'
      });
    }

    const oldStatus = link.status;
    await link.updateStatus(status, reason);

    // Track admin action
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   linkId,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'link_status_changed',
    //     old_status: oldStatus,
    //     new_status: status,
    //     reason
    //   }
    // });

    res.json({
      success: true,
      message: `Link status updated to ${status}`,
      data: {
        link: {
          id: link.id,
          title: link.title,
          status: link.status,
          updatedAt: link.updated_at
        }
      }
    });

  } catch (error) {
    console.error('Update link status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating link status'
    });
  }
});

module.exports = router;
