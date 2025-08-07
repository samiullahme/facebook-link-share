const express = require('express');
const { body, validationResult, param, query } = require('express-validator');
const { models: { Share, Link, User } } = require('../config/database');
const { auth, adminAuth, moderatorAuth, requireEmailVerification } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const shareIdValidation = [
  param('shareId')
    .isInt({ min: 1 })
    .withMessage('Share ID must be a positive integer')
];

const verifyShareValidation = [
  body('verificationData')
    .optional()
    .isObject()
    .withMessage('Verification data must be an object'),
  body('qualityScore')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Quality score must be between 0 and 100'),
  body('engagementMetrics')
    .optional()
    .isObject()
    .withMessage('Engagement metrics must be an object')
];

// @route   GET /api/shares
// @desc    Get shares (user's shares or all shares for admin)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      linkId,
      userId,
      sortBy = 'shared_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const currentUserId = req.user.id;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);

    let where = {};
    
    // Non-admin users can only see their own shares
    if (!isAdmin) {
      where.sharer_user_id = currentUserId;
    } else if (userId) {
      where.sharer_user_id = userId;
    }

    // Apply filters
    if (status) {
      where.verification_status = status;
    }

    if (linkId) {
      where.link_id = linkId;
    }

    const shares = await Share.findAndCountAll({
      where,
      include: [
        {
          model: Link,
          as: 'link',
          attributes: ['id', 'title', 'original_url', 'target_shares', 'current_shares'],
          include: [{
            model: User,
            as: 'owner',
            attributes: ['id', 'username']
          }]
        },
        {
          model: User,
          as: 'sharer',
          attributes: ['id', 'username', 'reputation_score']
        }
      ],
      order: [[sortBy, sortOrder]],
      limit: parseInt(limit),
      offset
    });

    // Add computed fields
    const sharesWithStatus = shares.rows.map(share => {
      const shareData = share.toJSON();
      return {
        ...shareData,
        isExpired: share.isExpired(),
        totalCredits: share.getTotalCredits(),
        verificationScore: share.getVerificationScore(),
        qualityScore: share.getQualityScore()
      };
    });

    res.json({
      success: true,
      data: {
        shares: sharesWithStatus,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(shares.count / parseInt(limit)),
          totalItems: shares.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get shares error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching shares'
    });
  }
});

// @route   GET /api/shares/:shareId
// @desc    Get a specific share
// @access  Private
router.get('/:shareId', auth, shareIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid share ID',
        errors: errors.array()
      });
    }

    const { shareId } = req.params;
    const userId = req.user.id;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);

    const share = await Share.findByPk(shareId, {
      include: [
        {
          model: Link,
          as: 'link',
          include: [{
            model: User,
            as: 'owner',
            attributes: ['id', 'username', 'reputation_score']
          }]
        },
        {
          model: User,
          as: 'sharer',
          attributes: ['id', 'username', 'reputation_score']
        }
      ]
    });

    if (!share) {
      return res.status(404).json({
        success: false,
        message: 'Share not found'
      });
    }

    // Check access permissions
    const isOwner = share.sharer_user_id === userId;
    const isLinkOwner = share.link.user_id === userId;
    
    if (!isOwner && !isLinkOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const shareResponse = {
      ...share.toJSON(),
      isExpired: share.isExpired(),
      totalCredits: share.getTotalCredits(),
      verificationScore: share.getVerificationScore(),
      qualityScore: share.getQualityScore(),
      trackedUrl: share.link.getTrackedUrl(share.sharer_user_id, share.id)
    };

    res.json({
      success: true,
      data: { share: shareResponse }
    });

  } catch (error) {
    console.error('Get share error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching share'
    });
  }
});

// @route   POST /api/shares/:shareId/click
// @desc    Record a click on a shared link (UTM tracking endpoint)
// @access  Public
router.post('/:shareId/click', shareIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid share ID',
        errors: errors.array()
      });
    }

    const { shareId } = req.params;
    const {
      utm_source,
      utm_medium,
      utm_campaign,
      utm_content,
      referrer,
      timestamp
    } = req.body;

    const share = await Share.findByPk(shareId, {
      include: [{
        model: Link,
        as: 'link'
      }]
    });

    if (!share) {
      return res.status(404).json({
        success: false,
        message: 'Share not found'
      });
    }

    if (share.isExpired()) {
      return res.status(400).json({
        success: false,
        message: 'Share has expired'
      });
    }

    // Record the click
    const clickData = {
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      referrer,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_content,
      timestamp: timestamp || new Date(),
      geographic_data: {
        // This would be populated by IP geolocation service
        country: null,
        region: null,
        city: null
      },
      device_info: {
        // This would be parsed from user agent
        browser: null,
        os: null,
        device_type: null
      }
    };

    await share.recordClick(clickData);

    // Track analytics
    // await Analytics.track('utm_click', {
    //   shareId: share.id,
    //   linkId: share.link_id,
    //   userId: share.sharer_user_id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     utm_source,
    //     utm_medium,
    //     utm_campaign,
    //     utm_content,
    //     referrer
    //   }
    // });

    res.json({
      success: true,
      message: 'Click recorded successfully',
      data: {
        redirectUrl: share.link.original_url
      }
    });

  } catch (error) {
    console.error('Record click error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error recording click'
    });
  }
});

// @route   PUT /api/shares/:shareId/verify
// @desc    Verify a share (admin/moderator only)
// @access  Private/Admin
router.put('/:shareId/verify', moderatorAuth, shareIdValidation, verifyShareValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { shareId } = req.params;
    const { verificationData, qualityScore, engagementMetrics, reason } = req.body;

    const share = await Share.findByPk(shareId, {
      include: [
        {
          model: Link,
          as: 'link',
          include: [{
            model: User,
            as: 'owner'
          }]
        },
        {
          model: User,
          as: 'sharer'
        }
      ]
    });

    if (!share) {
      return res.status(404).json({
        success: false,
        message: 'Share not found'
      });
    }

    if (share.verification_status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Share has already been processed'
      });
    }

    // Verify the share
    await share.verify({
      verificationData,
      qualityScore,
      engagementMetrics,
      verifiedBy: req.user.id,
      reason
    });

    // Track admin action
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   shareId: share.id,
    //   linkId: share.link_id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'share_verified',
    //     quality_score: qualityScore,
    //     credits_awarded: share.credits_earned,
    //     reason
    //   }
    // });

    res.json({
      success: true,
      message: 'Share verified successfully',
      data: {
        share: {
          id: share.id,
          verificationStatus: share.verification_status,
          creditsEarned: share.credits_earned,
          qualityScore: share.quality_score,
          verifiedAt: share.verified_at
        }
      }
    });

  } catch (error) {
    console.error('Verify share error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error verifying share'
    });
  }
});

// @route   PUT /api/shares/:shareId/reject
// @desc    Reject a share (admin/moderator only)
// @access  Private/Admin
router.put('/:shareId/reject', moderatorAuth, shareIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid share ID',
        errors: errors.array()
      });
    }

    const { shareId } = req.params;
    const { reason, fraudIndicators } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }

    const share = await Share.findByPk(shareId, {
      include: [
        {
          model: Link,
          as: 'link'
        },
        {
          model: User,
          as: 'sharer'
        }
      ]
    });

    if (!share) {
      return res.status(404).json({
        success: false,
        message: 'Share not found'
      });
    }

    if (share.verification_status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Share has already been processed'
      });
    }

    // Reject the share
    await share.reject({
      reason,
      fraudIndicators,
      rejectedBy: req.user.id
    });

    // Track admin action
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   shareId: share.id,
    //   linkId: share.link_id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'share_rejected',
    //     reason,
    //     fraud_indicators: fraudIndicators
    //   }
    // });

    res.json({
      success: true,
      message: 'Share rejected successfully',
      data: {
        share: {
          id: share.id,
          verificationStatus: share.verification_status,
          rejectionReason: reason,
          processedAt: share.verified_at
        }
      }
    });

  } catch (error) {
    console.error('Reject share error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error rejecting share'
    });
  }
});

// @route   GET /api/shares/pending
// @desc    Get pending shares for review (admin/moderator only)
// @access  Private/Admin
router.get('/pending/review', moderatorAuth, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      sortBy = 'shared_at',
      sortOrder = 'ASC',
      minClicks = 0,
      maxAge = 7 // days
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    // Calculate date threshold
    const ageThreshold = new Date();
    ageThreshold.setDate(ageThreshold.getDate() - parseInt(maxAge));

    const shares = await Share.findAndCountAll({
      where: {
        verification_status: 'pending',
        shared_at: {
          [require('sequelize').Op.gte]: ageThreshold
        }
      },
      include: [
        {
          model: Link,
          as: 'link',
          attributes: ['id', 'title', 'original_url', 'target_shares', 'current_shares'],
          include: [{
            model: User,
            as: 'owner',
            attributes: ['id', 'username']
          }]
        },
        {
          model: User,
          as: 'sharer',
          attributes: ['id', 'username', 'reputation_score', 'shares_completed']
        }
      ],
      order: [[sortBy, sortOrder]],
      limit: parseInt(limit),
      offset
    });

    // Filter by minimum clicks if specified
    let filteredShares = shares.rows;
    if (parseInt(minClicks) > 0) {
      filteredShares = shares.rows.filter(share => {
        const clicks = share.verification_data?.clicks || 0;
        return clicks >= parseInt(minClicks);
      });
    }

    // Add computed fields and priority scoring
    const sharesWithPriority = filteredShares.map(share => {
      const shareData = share.toJSON();
      const clicks = share.verification_data?.clicks || 0;
      const sharerReputation = share.sharer.reputation_score || 0;
      const ageInHours = (new Date() - new Date(share.shared_at)) / (1000 * 60 * 60);
      
      // Calculate priority score (higher = more urgent)
      let priorityScore = 0;
      priorityScore += Math.min(clicks * 2, 20); // Up to 20 points for clicks
      priorityScore += Math.min(sharerReputation / 10, 10); // Up to 10 points for reputation
      priorityScore += Math.max(0, 10 - (ageInHours / 24)); // Newer shares get more points
      
      return {
        ...shareData,
        priorityScore: Math.round(priorityScore),
        ageInHours: Math.round(ageInHours),
        clickCount: clicks,
        verificationScore: share.getVerificationScore(),
        qualityScore: share.getQualityScore()
      };
    });

    // Sort by priority if not explicitly sorted
    if (sortBy === 'shared_at' && sortOrder === 'ASC') {
      sharesWithPriority.sort((a, b) => b.priorityScore - a.priorityScore);
    }

    res.json({
      success: true,
      data: {
        shares: sharesWithPriority,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(shares.count / parseInt(limit)),
          totalItems: shares.count,
          itemsPerPage: parseInt(limit)
        },
        summary: {
          totalPending: shares.count,
          averageAge: sharesWithPriority.reduce((sum, s) => sum + s.ageInHours, 0) / sharesWithPriority.length,
          totalClicks: sharesWithPriority.reduce((sum, s) => sum + s.clickCount, 0)
        }
      }
    });

  } catch (error) {
    console.error('Get pending shares error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching pending shares'
    });
  }
});

// @route   GET /api/shares/stats
// @desc    Get share statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const { period = '7d', userId } = req.query;
    const currentUserId = req.user.id;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    
    // Non-admin users can only see their own stats
    const targetUserId = isAdmin && userId ? userId : currentUserId;
    
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '24h':
        startDate.setDate(startDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    const where = {
      sharer_user_id: targetUserId,
      shared_at: {
        [require('sequelize').Op.between]: [startDate, endDate]
      }
    };

    // Get share statistics
    const [totalShares, verifiedShares, pendingShares, rejectedShares] = await Promise.all([
      Share.count({ where }),
      Share.count({ where: { ...where, verification_status: 'verified' } }),
      Share.count({ where: { ...where, verification_status: 'pending' } }),
      Share.count({ where: { ...where, verification_status: 'rejected' } })
    ]);

    // Get credits earned
    const creditsResult = await Share.findAll({
      where: { ...where, verification_status: 'verified' },
      attributes: [
        [require('sequelize').Sequelize.fn('SUM', require('sequelize').Sequelize.col('credits_earned')), 'totalCredits']
      ],
      raw: true
    });
    
    const totalCredits = creditsResult[0]?.totalCredits || 0;

    // Get top performing shares
    const topShares = await Share.findAll({
      where,
      include: [{
        model: Link,
        as: 'link',
        attributes: ['id', 'title']
      }],
      order: [['credits_earned', 'DESC']],
      limit: 5
    });

    // Calculate verification rate
    const verificationRate = totalShares > 0 ? (verifiedShares / totalShares) * 100 : 0;
    
    // Calculate average credits per share
    const avgCreditsPerShare = verifiedShares > 0 ? totalCredits / verifiedShares : 0;

    res.json({
      success: true,
      data: {
        period,
        dateRange: { startDate, endDate },
        overview: {
          totalShares,
          verifiedShares,
          pendingShares,
          rejectedShares,
          totalCredits: parseFloat(totalCredits),
          verificationRate: Math.round(verificationRate * 100) / 100,
          avgCreditsPerShare: Math.round(avgCreditsPerShare * 100) / 100
        },
        topShares: topShares.map(share => ({
          id: share.id,
          linkTitle: share.link.title,
          creditsEarned: share.credits_earned,
          verificationStatus: share.verification_status,
          sharedAt: share.shared_at
        }))
      }
    });

  } catch (error) {
    console.error('Get share stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching share statistics'
    });
  }
});

// @route   POST /api/shares/bulk-verify
// @desc    Bulk verify shares (admin only)
// @access  Private/Admin
router.post('/bulk/verify', adminAuth, async (req, res) => {
  try {
    const { shareIds, verificationData, reason } = req.body;
    
    if (!Array.isArray(shareIds) || shareIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Share IDs array is required'
      });
    }

    if (shareIds.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Cannot process more than 100 shares at once'
      });
    }

    const shares = await Share.findAll({
      where: {
        id: { [require('sequelize').Op.in]: shareIds },
        verification_status: 'pending'
      },
      include: [
        { model: Link, as: 'link' },
        { model: User, as: 'sharer' }
      ]
    });

    if (shares.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No pending shares found with provided IDs'
      });
    }

    const results = {
      verified: 0,
      failed: 0,
      errors: []
    };

    // Process each share
    for (const share of shares) {
      try {
        await share.verify({
          verificationData,
          verifiedBy: req.user.id,
          reason: reason || 'Bulk verification'
        });
        results.verified++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          shareId: share.id,
          error: error.message
        });
      }
    }

    // Track admin action
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'bulk_verify_shares',
    //     total_shares: shareIds.length,
    //     verified_count: results.verified,
    //     failed_count: results.failed,
    //     reason
    //   }
    // });

    res.json({
      success: true,
      message: `Bulk verification completed. ${results.verified} verified, ${results.failed} failed.`,
      data: results
    });

  } catch (error) {
    console.error('Bulk verify shares error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bulk verification'
    });
  }
});

module.exports = router;
