const express = require('express');
const { query, validationResult } = require('express-validator');
const { models: { User, Link, Share } } = require('../config/database');
const { auth, adminAuth, moderatorAuth } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const dateRangeValidation = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date'),
  query('period')
    .optional()
    .isIn(['24h', '7d', '30d', '90d', 'all'])
    .withMessage('Period must be one of: 24h, 7d, 30d, 90d, all')
];

const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

// Helper function to calculate date range
function getDateRange(period, startDate, endDate) {
  const end = endDate ? new Date(endDate) : new Date();
  let start;

  if (startDate) {
    start = new Date(startDate);
  } else {
    start = new Date();
    switch (period) {
      case '24h':
        start.setDate(start.getDate() - 1);
        break;
      case '7d':
        start.setDate(start.getDate() - 7);
        break;
      case '30d':
        start.setDate(start.getDate() - 30);
        break;
      case '90d':
        start.setDate(start.getDate() - 90);
        break;
      case 'all':
        start = new Date('2020-01-01'); // Platform start date
        break;
      default:
        start.setDate(start.getDate() - 7);
    }
  }

  return { start, end };
}

// @route   GET /api/analytics/dashboard
// @desc    Get dashboard analytics
// @access  Private/Admin
router.get('/dashboard', adminAuth, dateRangeValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { period = '7d', startDate, endDate } = req.query;
    const { start, end } = getDateRange(period, startDate, endDate);

    // Get dashboard metrics
    const metrics = await Analytics.getDashboardMetrics(start, end);

    // Get additional platform statistics
    const [totalUsers, activeUsers, totalLinks, activeLinks, totalShares, verifiedShares] = await Promise.all([
      User.count(),
      User.count({ where: { status: 'active' } }),
      Link.count(),
      Link.count({ where: { status: 'active' } }),
      Share.count(),
      Share.count({ where: { verification_status: 'verified' } })
    ]);

    // Calculate growth rates (compared to previous period)
    const periodDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - periodDays);
    const prevEnd = new Date(start);

    const prevMetrics = await Analytics.getDashboardMetrics(prevStart, prevEnd);
    
    const calculateGrowthRate = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const growthRates = {
      users: calculateGrowthRate(metrics.newUsers, prevMetrics.newUsers),
      links: calculateGrowthRate(metrics.newLinks, prevMetrics.newLinks),
      shares: calculateGrowthRate(metrics.newShares, prevMetrics.newShares),
      pageViews: calculateGrowthRate(metrics.pageViews, prevMetrics.pageViews)
    };

    res.json({
      success: true,
      data: {
        period,
        dateRange: { start, end },
        overview: {
          totalUsers,
          activeUsers,
          totalLinks,
          activeLinks,
          totalShares,
          verifiedShares,
          verificationRate: totalShares > 0 ? (verifiedShares / totalShares) * 100 : 0
        },
        periodMetrics: {
          ...metrics,
          growthRates
        },
        comparison: {
          previousPeriod: prevMetrics,
          growthRates
        }
      }
    });

  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard analytics'
    });
  }
});

// @route   GET /api/analytics/conversion
// @desc    Get conversion funnel analytics
// @access  Private/Admin
router.get('/conversion', adminAuth, dateRangeValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { period = '7d', startDate, endDate } = req.query;
    const { start, end } = getDateRange(period, startDate, endDate);

    // Get conversion funnel data
    const funnelData = await Analytics.getConversionFunnel(start, end);

    // Calculate conversion rates
    const conversionRates = {
      visitToRegistration: funnelData.visits > 0 ? (funnelData.registrations / funnelData.visits) * 100 : 0,
      registrationToFirstLink: funnelData.registrations > 0 ? (funnelData.firstLinks / funnelData.registrations) * 100 : 0,
      linkToFirstShare: funnelData.links > 0 ? (funnelData.firstShares / funnelData.links) * 100 : 0,
      shareToVerification: funnelData.shares > 0 ? (funnelData.verifiedShares / funnelData.shares) * 100 : 0
    };

    // Get top referrers
    const topReferrers = await Analytics.getTopReferrers(start, end, 10);

    res.json({
      success: true,
      data: {
        period,
        dateRange: { start, end },
        funnel: {
          steps: [
            { name: 'Visits', count: funnelData.visits, rate: 100 },
            { name: 'Registrations', count: funnelData.registrations, rate: conversionRates.visitToRegistration },
            { name: 'First Link Submission', count: funnelData.firstLinks, rate: conversionRates.registrationToFirstLink },
            { name: 'First Share', count: funnelData.firstShares, rate: conversionRates.linkToFirstShare },
            { name: 'Verified Shares', count: funnelData.verifiedShares, rate: conversionRates.shareToVerification }
          ],
          conversionRates
        },
        referrers: topReferrers
      }
    });

  } catch (error) {
    console.error('Conversion analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching conversion analytics'
    });
  }
});

// @route   GET /api/analytics/utm
// @desc    Get UTM tracking analytics
// @access  Private/Admin
router.get('/utm', adminAuth, dateRangeValidation, paginationValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { period = '7d', startDate, endDate, page = 1, limit = 20 } = req.query;
    const { start, end } = getDateRange(period, startDate, endDate);

    // Get UTM analytics
    const utmData = await Analytics.getUTMAnalytics(start, end);

    // Get detailed UTM performance with pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const detailedUTM = await Analytics.findAll({
      where: {
        event_type: 'utm_click',
        created_at: {
          [require('sequelize').Op.between]: [start, end]
        },
        utm_source: { [require('sequelize').Op.ne]: null }
      },
      attributes: [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_content',
        [require('sequelize').Sequelize.fn('COUNT', require('sequelize').Sequelize.col('id')), 'clicks'],
        [require('sequelize').Sequelize.fn('COUNT', require('sequelize').Sequelize.fn('DISTINCT', require('sequelize').Sequelize.col('session_id'))), 'sessions']
      ],
      group: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'],
      order: [[require('sequelize').Sequelize.literal('clicks'), 'DESC']],
      limit: parseInt(limit),
      offset,
      raw: true
    });

    // Get total count for pagination
    const totalUTMCombinations = await Analytics.count({
      where: {
        event_type: 'utm_click',
        created_at: {
          [require('sequelize').Op.between]: [start, end]
        },
        utm_source: { [require('sequelize').Op.ne]: null }
      },
      distinct: true,
      col: 'utm_campaign'
    });

    res.json({
      success: true,
      data: {
        period,
        dateRange: { start, end },
        summary: utmData,
        detailed: detailedUTM,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalUTMCombinations / parseInt(limit)),
          totalItems: totalUTMCombinations,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('UTM analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching UTM analytics'
    });
  }
});

// @route   GET /api/analytics/geographic
// @desc    Get geographic analytics
// @access  Private/Admin
router.get('/geographic', adminAuth, dateRangeValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { period = '7d', startDate, endDate } = req.query;
    const { start, end } = getDateRange(period, startDate, endDate);

    // Get geographic analytics
    const geoData = await Analytics.getGeographicAnalytics(start, end);

    res.json({
      success: true,
      data: {
        period,
        dateRange: { start, end },
        geographic: geoData
      }
    });

  } catch (error) {
    console.error('Geographic analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching geographic analytics'
    });
  }
});

// @route   GET /api/analytics/device
// @desc    Get device and browser analytics
// @access  Private/Admin
router.get('/device', adminAuth, dateRangeValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { period = '7d', startDate, endDate } = req.query;
    const { start, end } = getDateRange(period, startDate, endDate);

    // Get device analytics
    const deviceData = await Analytics.getDeviceAnalytics(start, end);

    res.json({
      success: true,
      data: {
        period,
        dateRange: { start, end },
        devices: deviceData
      }
    });

  } catch (error) {
    console.error('Device analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching device analytics'
    });
  }
});

// @route   GET /api/analytics/errors
// @desc    Get error analytics
// @access  Private/Admin
router.get('/errors', adminAuth, dateRangeValidation, paginationValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { period = '7d', startDate, endDate, page = 1, limit = 20 } = req.query;
    const { start, end } = getDateRange(period, startDate, endDate);
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Get error analytics
    const errorData = await Analytics.getErrorAnalytics(start, end);

    // Get detailed error logs
    const errorLogs = await Analytics.findAndCountAll({
      where: {
        event_type: 'error',
        created_at: {
          [require('sequelize').Op.between]: [start, end]
        }
      },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      success: true,
      data: {
        period,
        dateRange: { start, end },
        summary: errorData,
        logs: errorLogs.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(errorLogs.count / parseInt(limit)),
          totalItems: errorLogs.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching error analytics'
    });
  }
});

// @route   GET /api/analytics/user/:userId
// @desc    Get user-specific analytics
// @access  Private
router.get('/user/:userId', auth, dateRangeValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { userId } = req.params;
    const { period = '7d', startDate, endDate } = req.query;
    const currentUserId = req.user.id;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);

    // Check access permissions
    if (parseInt(userId) !== currentUserId && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own analytics.'
      });
    }

    const { start, end } = getDateRange(period, startDate, endDate);

    // Get user analytics
    const userAnalytics = await Analytics.findAll({
      where: {
        user_id: userId,
        created_at: {
          [require('sequelize').Op.between]: [start, end]
        }
      },
      attributes: [
        'event_type',
        [require('sequelize').Sequelize.fn('COUNT', require('sequelize').Sequelize.col('id')), 'count'],
        [require('sequelize').Sequelize.fn('DATE', require('sequelize').Sequelize.col('created_at')), 'date']
      ],
      group: ['event_type', require('sequelize').Sequelize.fn('DATE', require('sequelize').Sequelize.col('created_at'))],
      order: [['date', 'ASC']],
      raw: true
    });

    // Get user's link and share performance
    const [userLinks, userShares] = await Promise.all([
      Link.findAll({
        where: {
          user_id: userId,
          created_at: {
            [require('sequelize').Op.between]: [start, end]
          }
        },
        attributes: [
          'id', 'title', 'target_shares', 'current_shares', 'verified_shares', 
          'status', 'created_at'
        ],
        order: [['created_at', 'DESC']]
      }),
      Share.findAll({
        where: {
          sharer_user_id: userId,
          shared_at: {
            [require('sequelize').Op.between]: [start, end]
          }
        },
        include: [{
          model: Link,
          as: 'link',
          attributes: ['id', 'title']
        }],
        attributes: [
          'id', 'verification_status', 'credits_earned', 'quality_score', 
          'shared_at', 'verified_at'
        ],
        order: [['shared_at', 'DESC']]
      })
    ]);

    // Calculate summary statistics
    const totalCreditsEarned = userShares
      .filter(share => share.verification_status === 'verified')
      .reduce((sum, share) => sum + (share.credits_earned || 0), 0);

    const avgQualityScore = userShares
      .filter(share => share.quality_score !== null)
      .reduce((sum, share, _, arr) => sum + share.quality_score / arr.length, 0);

    const verificationRate = userShares.length > 0 
      ? (userShares.filter(share => share.verification_status === 'verified').length / userShares.length) * 100 
      : 0;

    res.json({
      success: true,
      data: {
        userId: parseInt(userId),
        period,
        dateRange: { start, end },
        summary: {
          totalLinks: userLinks.length,
          totalShares: userShares.length,
          totalCreditsEarned,
          avgQualityScore: Math.round(avgQualityScore * 100) / 100,
          verificationRate: Math.round(verificationRate * 100) / 100
        },
        activity: userAnalytics,
        links: userLinks,
        shares: userShares
      }
    });

  } catch (error) {
    console.error('User analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user analytics'
    });
  }
});

// @route   POST /api/analytics/track
// @desc    Track custom event
// @access  Private
router.post('/track', auth, async (req, res) => {
  try {
    const { eventType, eventData, linkId, shareId } = req.body;
    
    if (!eventType) {
      return res.status(400).json({
        success: false,
        message: 'Event type is required'
      });
    }

    // Track the event
    await Analytics.track(eventType, {
      userId: req.user.id,
      linkId,
      shareId,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      eventData
    });

    res.json({
      success: true,
      message: 'Event tracked successfully'
    });

  } catch (error) {
    console.error('Track event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error tracking event'
    });
  }
});

// @route   GET /api/analytics/export
// @desc    Export analytics data
// @access  Private/Admin
router.get('/export', adminAuth, dateRangeValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { period = '7d', startDate, endDate, format = 'json', eventType } = req.query;
    const { start, end } = getDateRange(period, startDate, endDate);

    const where = {
      created_at: {
        [require('sequelize').Op.between]: [start, end]
      }
    };

    if (eventType) {
      where.event_type = eventType;
    }

    const analyticsData = await Analytics.findAll({
      where,
      order: [['created_at', 'DESC']],
      limit: 10000 // Limit export size
    });

    if (format === 'csv') {
      // Convert to CSV format
      const csvHeader = 'ID,Event Type,User ID,Link ID,Share ID,IP Address,User Agent,Created At,Event Data\n';
      const csvRows = analyticsData.map(row => {
        return [
          row.id,
          row.event_type,
          row.user_id || '',
          row.link_id || '',
          row.share_id || '',
          row.ip_address || '',
          `"${row.user_agent || ''}"`,
          row.created_at,
          `"${JSON.stringify(row.event_data || {})}"`
        ].join(',');
      }).join('\n');

      const csvContent = csvHeader + csvRows;
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="analytics-${period}-${Date.now()}.csv"`);
      res.send(csvContent);
    } else {
      // JSON format
      res.json({
        success: true,
        data: {
          period,
          dateRange: { start, end },
          totalRecords: analyticsData.length,
          records: analyticsData
        }
      });
    }

  } catch (error) {
    console.error('Export analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error exporting analytics'
    });
  }
});

module.exports = router;
