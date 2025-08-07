const express = require('express');
const { body, validationResult, param, query } = require('express-validator');
const { models: { Report, User, Link, Share } } = require('../config/database');
const { auth, adminAuth, moderatorAuth, requireEmailVerification } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const createReportValidation = [
  body('type')
    .isIn(['user', 'link', 'share'])
    .withMessage('Report type must be user, link, or share'),
  body('category')
    .isIn(['spam', 'inappropriate', 'fraud', 'copyright', 'harassment', 'fake', 'other'])
    .withMessage('Invalid report category'),
  body('title')
    .isLength({ min: 5, max: 200 })
    .trim()
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .isLength({ min: 10, max: 2000 })
    .trim()
    .withMessage('Description must be between 10 and 2000 characters'),
  body('reportedUserId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Reported user ID must be a positive integer'),
  body('linkId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Link ID must be a positive integer'),
  body('shareId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Share ID must be a positive integer'),
  body('evidence')
    .optional()
    .isObject()
    .withMessage('Evidence must be an object')
];

const reportIdValidation = [
  param('reportId')
    .isInt({ min: 1 })
    .withMessage('Report ID must be a positive integer')
];

const resolveReportValidation = [
  body('action')
    .isIn(['dismiss', 'warn', 'suspend', 'ban', 'remove_content', 'flag_content'])
    .withMessage('Invalid resolution action'),
  body('reason')
    .isLength({ min: 5, max: 1000 })
    .trim()
    .withMessage('Reason must be between 5 and 1000 characters'),
  body('notes')
    .optional()
    .isLength({ max: 2000 })
    .trim()
    .withMessage('Notes must be less than 2000 characters')
];

// @route   POST /api/reports
// @desc    Create a new report
// @access  Private
router.post('/', auth, requireEmailVerification, createReportValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      type,
      category,
      title,
      description,
      reportedUserId,
      linkId,
      shareId,
      evidence
    } = req.body;
    
    const reporterId = req.user.id;

    // Validation based on report type
    if (type === 'user' && !reportedUserId) {
      return res.status(400).json({
        success: false,
        message: 'Reported user ID is required for user reports'
      });
    }

    if (type === 'link' && !linkId) {
      return res.status(400).json({
        success: false,
        message: 'Link ID is required for link reports'
      });
    }

    if (type === 'share' && !shareId) {
      return res.status(400).json({
        success: false,
        message: 'Share ID is required for share reports'
      });
    }

    // Prevent self-reporting
    if (type === 'user' && reportedUserId === reporterId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot report yourself'
      });
    }

    // Check if reported entity exists
    if (type === 'user') {
      const reportedUser = await User.findByPk(reportedUserId);
      if (!reportedUser) {
        return res.status(404).json({
          success: false,
          message: 'Reported user not found'
        });
      }
    }

    if (type === 'link') {
      const link = await Link.findByPk(linkId);
      if (!link) {
        return res.status(404).json({
          success: false,
          message: 'Reported link not found'
        });
      }
      // Auto-set reported user from link owner
      if (!reportedUserId) {
        req.body.reportedUserId = link.user_id;
      }
    }

    if (type === 'share') {
      const share = await Share.findByPk(shareId);
      if (!share) {
        return res.status(404).json({
          success: false,
          message: 'Reported share not found'
        });
      }
      // Auto-set reported user from sharer
      if (!reportedUserId) {
        req.body.reportedUserId = share.sharer_user_id;
      }
    }

    // Check for duplicate reports
    const existingReport = await Report.findOne({
      where: {
        reporter_user_id: reporterId,
        reported_user_id: req.body.reportedUserId || reportedUserId,
        link_id: linkId || null,
        share_id: shareId || null,
        status: { [require('sequelize').Op.in]: ['pending', 'in_review'] }
      }
    });

    if (existingReport) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this content',
        data: { existingReportId: existingReport.id }
      });
    }

    // Calculate priority and severity
    const priority = Report.calculatePriority(category, evidence);
    const severity = ['spam', 'fraud', 'harassment'].includes(category) ? 'high' : 'medium';

    // Create the report
    const report = await Report.create({
      reporter_user_id: reporterId,
      reported_user_id: req.body.reportedUserId || reportedUserId,
      link_id: linkId || null,
      share_id: shareId || null,
      type,
      category,
      title,
      description,
      evidence: evidence || {},
      severity,
      priority,
      status: 'pending'
    });

    // Track analytics
    // await Analytics.track('report_created', {
    //   userId: reporterId,
    //   reportId: report.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     report_type: type,
    //     category,
    //     severity,
    //     priority,
    //     reported_user_id: req.body.reportedUserId || reportedUserId,
    //     link_id: linkId,
    //     share_id: shareId
    //   }
    // });

    // Auto-detect similar reports for pattern analysis
    const similarReports = await Report.countSimilarReports(
      req.body.reportedUserId || reportedUserId,
      category,
      7 // Last 7 days
    );

    // If multiple similar reports, escalate priority
    if (similarReports >= 3) {
      await report.update({ 
        priority: Math.min(report.priority + 2, 5),
        notes: `Auto-escalated: ${similarReports} similar reports in last 7 days`
      });
    }

    const reportResponse = {
      id: report.id,
      type: report.type,
      category: report.category,
      title: report.title,
      status: report.status,
      severity: report.severity,
      priority: report.priority,
      createdAt: report.created_at
    };

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      data: { 
        report: reportResponse,
        similarReports
      }
    });

  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating report'
    });
  }
});

// @route   GET /api/reports
// @desc    Get reports (user's own reports or all for admin)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      category,
      type,
      severity,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const userId = req.user.id;
    const isAdmin = ['admin', 'super_admin', 'moderator'].includes(req.user.role);

    let where = {};
    
    // Non-admin users can only see their own reports
    if (!isAdmin) {
      where.reporter_user_id = userId;
    }

    // Apply filters
    if (status) where.status = status;
    if (category) where.category = category;
    if (type) where.type = type;
    if (severity) where.severity = severity;

    const reports = await Report.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'username']
        },
        {
          model: User,
          as: 'reported',
          attributes: ['id', 'username', 'status']
        },
        {
          model: Link,
          as: 'link',
          attributes: ['id', 'title', 'status'],
          required: false
        },
        {
          model: Share,
          as: 'share',
          attributes: ['id', 'verification_status'],
          required: false
        },
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'username'],
          required: false
        }
      ],
      order: [[sortBy, sortOrder]],
      limit: parseInt(limit),
      offset
    });

    // Add computed fields
    const reportsWithStatus = reports.rows.map(report => {
      const reportData = report.toJSON();
      return {
        ...reportData,
        isOverdue: report.isOverdue(),
        ageInHours: report.getAgeInHours()
      };
    });

    res.json({
      success: true,
      data: {
        reports: reportsWithStatus,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(reports.count / parseInt(limit)),
          totalItems: reports.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching reports'
    });
  }
});

// @route   GET /api/reports/:reportId
// @desc    Get a specific report
// @access  Private
router.get('/:reportId', auth, reportIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report ID',
        errors: errors.array()
      });
    }

    const { reportId } = req.params;
    const userId = req.user.id;
    const isAdmin = ['admin', 'super_admin', 'moderator'].includes(req.user.role);

    const report = await Report.findByPk(reportId, {
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'username', 'reputation_score']
        },
        {
          model: User,
          as: 'reported',
          attributes: ['id', 'username', 'status', 'reputation_score']
        },
        {
          model: Link,
          as: 'link',
          attributes: ['id', 'title', 'original_url', 'status'],
          required: false
        },
        {
          model: Share,
          as: 'share',
          attributes: ['id', 'verification_status', 'shared_at'],
          required: false
        },
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'username'],
          required: false
        }
      ]
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check access permissions
    const isReporter = report.reporter_user_id === userId;
    const isAssignee = report.assigned_to === userId;
    
    if (!isReporter && !isAssignee && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Get similar reports for context (admin only)
    let similarReports = [];
    if (isAdmin) {
      similarReports = await Report.findAll({
        where: {
          reported_user_id: report.reported_user_id,
          category: report.category,
          id: { [require('sequelize').Op.ne]: report.id },
          created_at: {
            [require('sequelize').Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        },
        include: [{
          model: User,
          as: 'reporter',
          attributes: ['id', 'username']
        }],
        order: [['created_at', 'DESC']],
        limit: 10
      });
    }

    const reportResponse = {
      ...report.toJSON(),
      isOverdue: report.isOverdue(),
      ageInHours: report.getAgeInHours(),
      similarReports: isAdmin ? similarReports : undefined
    };

    res.json({
      success: true,
      data: { report: reportResponse }
    });

  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching report'
    });
  }
});

// @route   PUT /api/reports/:reportId/assign
// @desc    Assign report to moderator (admin only)
// @access  Private/Admin
router.put('/:reportId/assign', moderatorAuth, reportIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report ID',
        errors: errors.array()
      });
    }

    const { reportId } = req.params;
    const { assigneeId, notes } = req.body;

    const report = await Report.findByPk(reportId);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Validate assignee
    if (assigneeId) {
      const assignee = await User.findByPk(assigneeId);
      if (!assignee || !['admin', 'super_admin', 'moderator'].includes(assignee.role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid assignee. Must be admin or moderator.'
        });
      }
    }

    // Assign the report
    await report.assign(assigneeId || req.user.id, notes);

    // Track admin action
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   reportId: report.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'report_assigned',
    //     assignee_id: assigneeId || req.user.id,
    //     notes
    //   }
    // });

    res.json({
      success: true,
      message: 'Report assigned successfully',
      data: {
        report: {
          id: report.id,
          status: report.status,
          assignedTo: report.assigned_to,
          assignedAt: report.assigned_at
        }
      }
    });

  } catch (error) {
    console.error('Assign report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error assigning report'
    });
  }
});

// @route   PUT /api/reports/:reportId/resolve
// @desc    Resolve a report (admin/moderator only)
// @access  Private/Admin
router.put('/:reportId/resolve', moderatorAuth, reportIdValidation, resolveReportValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { reportId } = req.params;
    const { action, reason, notes, impactAssessment } = req.body;

    const report = await Report.findByPk(reportId, {
      include: [
        { model: User, as: 'reported' },
        { model: Link, as: 'link' },
        { model: Share, as: 'share' }
      ]
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    if (report.status === 'resolved') {
      return res.status(400).json({
        success: false,
        message: 'Report has already been resolved'
      });
    }

    // Resolve the report
    await report.resolve({
      action,
      reason,
      notes,
      impactAssessment,
      resolvedBy: req.user.id
    });

    // Track admin action
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   reportId: report.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'report_resolved',
    //     resolution_action: action,
    //     reason,
    //     reported_user_id: report.reported_user_id
    //   }
    // });

    res.json({
      success: true,
      message: 'Report resolved successfully',
      data: {
        report: {
          id: report.id,
          status: report.status,
          resolutionAction: report.resolution_action,
          resolvedAt: report.resolved_at,
          resolvedBy: report.resolved_by
        }
      }
    });

  } catch (error) {
    console.error('Resolve report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error resolving report'
    });
  }
});

// @route   PUT /api/reports/:reportId/escalate
// @desc    Escalate a report (moderator only)
// @access  Private/Moderator
router.put('/:reportId/escalate', moderatorAuth, reportIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report ID',
        errors: errors.array()
      });
    }

    const { reportId } = req.params;
    const { reason, notes } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Escalation reason is required'
      });
    }

    const report = await Report.findByPk(reportId);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    if (report.status === 'resolved') {
      return res.status(400).json({
        success: false,
        message: 'Cannot escalate resolved report'
      });
    }

    // Escalate the report
    await report.escalate(reason, notes, req.user.id);

    // Track admin action
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   reportId: report.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'report_escalated',
    //     reason,
    //     notes
    //   }
    // });

    res.json({
      success: true,
      message: 'Report escalated successfully',
      data: {
        report: {
          id: report.id,
          status: report.status,
          priority: report.priority,
          escalatedAt: report.escalated_at
        }
      }
    });

  } catch (error) {
    console.error('Escalate report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error escalating report'
    });
  }
});

// @route   GET /api/reports/stats/overview
// @desc    Get report statistics (admin only)
// @access  Private/Admin
router.get('/stats/overview', adminAuth, async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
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
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    // Get report statistics
    const stats = await Report.getReportStats(startDate, endDate);
    
    // Get pending reports count
    const pendingReports = await Report.getPendingReports();
    const overdueReports = await Report.getOverdueReports();
    
    // Get top reporters
    const topReporters = await Report.getTopReporters(startDate, endDate, 10);

    res.json({
      success: true,
      data: {
        period,
        dateRange: { startDate, endDate },
        overview: {
          ...stats,
          pendingCount: pendingReports.length,
          overdueCount: overdueReports.length
        },
        pending: pendingReports.slice(0, 10), // Latest 10
        overdue: overdueReports.slice(0, 10), // Latest 10
        topReporters
      }
    });

  } catch (error) {
    console.error('Get report stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching report statistics'
    });
  }
});

// @route   POST /api/reports/bulk/assign
// @desc    Bulk assign reports (admin only)
// @access  Private/Admin
router.post('/bulk/assign', adminAuth, async (req, res) => {
  try {
    const { reportIds, assigneeId, notes } = req.body;
    
    if (!Array.isArray(reportIds) || reportIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Report IDs array is required'
      });
    }

    if (reportIds.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Cannot assign more than 50 reports at once'
      });
    }

    // Validate assignee
    if (assigneeId) {
      const assignee = await User.findByPk(assigneeId);
      if (!assignee || !['admin', 'super_admin', 'moderator'].includes(assignee.role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid assignee. Must be admin or moderator.'
        });
      }
    }

    const reports = await Report.findAll({
      where: {
        id: { [require('sequelize').Op.in]: reportIds },
        status: { [require('sequelize').Op.in]: ['pending', 'in_review'] }
      }
    });

    if (reports.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No assignable reports found with provided IDs'
      });
    }

    const results = {
      assigned: 0,
      failed: 0,
      errors: []
    };

    // Process each report
    for (const report of reports) {
      try {
        await report.assign(assigneeId || req.user.id, notes);
        results.assigned++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          reportId: report.id,
          error: error.message
        });
      }
    }

    // TODO: Add analytics tracking later
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'bulk_assign_reports',
    //     total_reports: reportIds.length,
    //     assigned_count: results.assigned,
    //     failed_count: results.failed,
    //     assignee_id: assigneeId || req.user.id
    //   }
    // });

    res.json({
      success: true,
      message: `Bulk assignment completed. ${results.assigned} assigned, ${results.failed} failed.`,
      data: results
    });

  } catch (error) {
    console.error('Bulk assign reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bulk assignment'
    });
  }
});

module.exports = router;
