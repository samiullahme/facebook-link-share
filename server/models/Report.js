const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Report = sequelize.define('Report', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    reporter_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    reported_user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    link_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'links',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    share_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'shares',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    report_type: {
      type: DataTypes.ENUM(
        'spam', 'inappropriate_content', 'fake_sharing', 'harassment', 
        'copyright_violation', 'malicious_link', 'fraud', 'bot_activity',
        'terms_violation', 'privacy_violation', 'other'
      ),
      allowNull: false
    },
    report_category: {
      type: DataTypes.ENUM('user', 'link', 'share', 'general'),
      allowNull: false
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    evidence: {
      type: DataTypes.JSON,
      defaultValue: {
        screenshots: [],
        urls: [],
        additional_info: {},
        timestamps: [],
        ip_addresses: [],
        user_agents: []
      },
      allowNull: false
    },
    severity: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      defaultValue: 'medium',
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'under_review', 'resolved', 'dismissed', 'escalated'),
      defaultValue: 'pending',
      allowNull: false
    },
    priority: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
      allowNull: false,
      validate: {
        min: 1,
        max: 5
      }
    },
    assigned_to: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    resolution: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    resolution_type: {
      type: DataTypes.ENUM(
        'no_action', 'warning_issued', 'content_removed', 'user_suspended',
        'user_banned', 'link_blocked', 'share_invalidated', 'policy_updated',
        'escalated_to_legal', 'other'
      ),
      allowNull: true
    },
    admin_notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    public_response: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    resolved_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    resolved_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    escalated_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    escalated_to: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    follow_up_required: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    follow_up_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    reporter_satisfaction: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1,
        max: 5
      }
    },
    reporter_feedback: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    auto_detected: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    detection_confidence: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      validate: {
        min: 0,
        max: 1.00
      }
    },
    similar_reports_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    impact_assessment: {
      type: DataTypes.JSON,
      defaultValue: {
        affected_users: 0,
        affected_links: 0,
        affected_shares: 0,
        potential_damage: 'low',
        business_impact: 'minimal'
      },
      allowNull: false
    },
    legal_implications: {
      type: DataTypes.JSON,
      defaultValue: {
        requires_legal_review: false,
        potential_violations: [],
        jurisdiction: null,
        compliance_issues: []
      },
      allowNull: false
    }
  }, {
    tableName: 'reports',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['reporter_user_id']
      },
      {
        fields: ['reported_user_id']
      },
      {
        fields: ['link_id']
      },
      {
        fields: ['share_id']
      },
      {
        fields: ['report_type']
      },
      {
        fields: ['report_category']
      },
      {
        fields: ['status']
      },
      {
        fields: ['severity']
      },
      {
        fields: ['priority']
      },
      {
        fields: ['assigned_to']
      },
      {
        fields: ['resolved_by']
      },
      {
        fields: ['auto_detected']
      },
      {
        fields: ['created_at']
      },
      {
        fields: ['resolved_at']
      },
      {
        fields: ['follow_up_date']
      }
    ],
    hooks: {
      beforeCreate: async (report) => {
        // Auto-assign priority based on severity and type
        if (!report.priority || report.priority === 3) {
          report.priority = Report.calculatePriority(report.severity, report.report_type);
        }
        
        // Check for similar reports
        report.similar_reports_count = await Report.countSimilarReports(report);
        
        // Auto-escalate if critical
        if (report.severity === 'critical' || report.similar_reports_count >= 5) {
          report.status = 'escalated';
          report.escalated_at = new Date();
        }
      },
      afterCreate: async (report) => {
        // Track analytics
        // await sequelize.models.Analytics.track('report_submitted', {
        //   userId: report.reporter_user_id,
        //   eventData: {
        //     report_type: report.report_type,
        //     severity: report.severity,
        //     category: report.report_category,
        //     auto_detected: report.auto_detected
        //   }
        // });
        
        // Update user reputation if reporting suspicious activity
        if (['spam', 'fake_sharing', 'fraud', 'bot_activity'].includes(report.report_type)) {
          const reporter = await sequelize.models.User.findByPk(report.reporter_user_id);
          if (reporter) {
            await reporter.increment('reputation_score', { by: 1 });
          }
        }
      },
      afterUpdate: async (report) => {
        // Track status changes
        if (report.changed('status')) {
          // await sequelize.models.Analytics.track('admin_action', {
          //   userId: report.assigned_to || report.resolved_by,
          //   eventData: {
          //     action: 'report_status_changed',
          //     report_id: report.id,
          //     old_status: report._previousDataValues.status,
          //     new_status: report.status,
          //     resolution_type: report.resolution_type
          //   }
          // });
        }
      }
    }
  });

  // Instance methods
  Report.prototype.assign = async function(adminUserId, notes = null) {
    this.assigned_to = adminUserId;
    this.status = 'under_review';
    if (notes) {
      this.admin_notes = notes;
    }
    await this.save();
    return this;
  };

  Report.prototype.resolve = async function(resolution, resolutionType, resolvedBy, publicResponse = null) {
    this.status = 'resolved';
    this.resolution = resolution;
    this.resolution_type = resolutionType;
    this.resolved_at = new Date();
    this.resolved_by = resolvedBy;
    if (publicResponse) {
      this.public_response = publicResponse;
    }
    
    await this.save();
    
    // Execute resolution actions
    await this.executeResolutionActions();
    
    return this;
  };

  Report.prototype.dismiss = async function(reason, dismissedBy) {
    this.status = 'dismissed';
    this.resolution = reason;
    this.resolution_type = 'no_action';
    this.resolved_at = new Date();
    this.resolved_by = dismissedBy;
    
    await this.save();
    return this;
  };

  Report.prototype.escalate = async function(escalatedTo, reason = null) {
    this.status = 'escalated';
    this.escalated_at = new Date();
    this.escalated_to = escalatedTo;
    this.priority = Math.min(5, this.priority + 1);
    
    if (reason) {
      this.admin_notes = (this.admin_notes || '') + '\n\nEscalation reason: ' + reason;
    }
    
    await this.save();
    return this;
  };

  Report.prototype.addEvidence = async function(evidence) {
    this.evidence = {
      ...this.evidence,
      ...evidence,
      timestamps: [...(this.evidence.timestamps || []), new Date()]
    };
    
    await this.save();
    return this;
  };

  Report.prototype.updateImpactAssessment = async function(assessment) {
    this.impact_assessment = {
      ...this.impact_assessment,
      ...assessment
    };
    
    // Auto-escalate if high impact
    if (assessment.affected_users > 100 || assessment.business_impact === 'significant') {
      this.severity = 'high';
      this.priority = Math.min(5, this.priority + 1);
    }
    
    await this.save();
    return this;
  };

  Report.prototype.executeResolutionActions = async function() {
    switch (this.resolution_type) {
      case 'content_removed':
        if (this.link_id) {
          const link = await sequelize.models.Link.findByPk(this.link_id);
          if (link) {
            await link.updateStatus('blocked', 'Removed due to report: ' + this.id);
          }
        }
        break;
        
      case 'user_suspended':
        if (this.reported_user_id) {
          const user = await sequelize.models.User.findByPk(this.reported_user_id);
          if (user) {
            await user.updateStatus('suspended', 'Suspended due to report: ' + this.id);
          }
        }
        break;
        
      case 'user_banned':
        if (this.reported_user_id) {
          const user = await sequelize.models.User.findByPk(this.reported_user_id);
          if (user) {
            await user.updateStatus('banned', 'Banned due to report: ' + this.id);
          }
        }
        break;
        
      case 'share_invalidated':
        if (this.share_id) {
          const share = await sequelize.models.Share.findByPk(this.share_id);
          if (share) {
            await share.reject('Invalidated due to report: ' + this.id, this.resolved_by);
          }
        }
        break;
        
      case 'warning_issued':
        if (this.reported_user_id) {
          // Send warning notification (implement notification system)
          console.log(`Warning issued to user ${this.reported_user_id} for report ${this.id}`);
        }
        break;
    }
  };

  Report.prototype.requestFollowUp = async function(followUpDate, notes = null) {
    this.follow_up_required = true;
    this.follow_up_date = followUpDate;
    
    if (notes) {
      this.admin_notes = (this.admin_notes || '') + '\n\nFollow-up scheduled: ' + notes;
    }
    
    await this.save();
    return this;
  };

  Report.prototype.recordSatisfaction = async function(rating, feedback = null) {
    this.reporter_satisfaction = rating;
    if (feedback) {
      this.reporter_feedback = feedback;
    }
    
    await this.save();
    return this;
  };

  Report.prototype.getAge = function() {
    return Date.now() - new Date(this.created_at).getTime();
  };

  Report.prototype.isOverdue = function() {
    const ageInHours = this.getAge() / (1000 * 60 * 60);
    const slaHours = {
      'critical': 2,
      'high': 8,
      'medium': 24,
      'low': 72
    };
    
    return ageInHours > (slaHours[this.severity] || 24);
  };

  // Class methods
  Report.calculatePriority = function(severity, reportType) {
    let priority = 3; // default medium
    
    // Severity-based priority
    switch (severity) {
      case 'critical': priority = 5; break;
      case 'high': priority = 4; break;
      case 'medium': priority = 3; break;
      case 'low': priority = 2; break;
    }
    
    // Type-based adjustments
    const highPriorityTypes = ['fraud', 'malicious_link', 'harassment', 'copyright_violation'];
    if (highPriorityTypes.includes(reportType)) {
      priority = Math.min(5, priority + 1);
    }
    
    return priority;
  };

  Report.countSimilarReports = async function(report) {
    const where = {
      report_type: report.report_type,
      created_at: {
        [sequelize.Sequelize.Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
      }
    };
    
    if (report.reported_user_id) {
      where.reported_user_id = report.reported_user_id;
    } else if (report.link_id) {
      where.link_id = report.link_id;
    }
    
    return await this.count({ where });
  };

  Report.getPendingReports = function(options = {}) {
    const where = {
      status: { [sequelize.Sequelize.Op.in]: ['pending', 'under_review'] }
    };
    
    if (options.severity) {
      where.severity = options.severity;
    }
    
    if (options.assignedTo) {
      where.assigned_to = options.assignedTo;
    }
    
    return this.findAll({
      where,
      include: [
        {
          model: sequelize.models.User,
          as: 'reporter',
          attributes: ['id', 'username', 'reputation_score']
        },
        {
          model: sequelize.models.User,
          as: 'reported_user',
          attributes: ['id', 'username', 'status']
        },
        {
          model: sequelize.models.Link,
          as: 'link',
          attributes: ['id', 'title', 'original_url', 'status']
        }
      ],
      order: [['priority', 'DESC'], ['created_at', 'ASC']],
      limit: options.limit || 50
    });
  };

  Report.getOverdueReports = function() {
    return this.findAll({
      where: {
        status: { [sequelize.Sequelize.Op.in]: ['pending', 'under_review'] }
      },
      include: [
        {
          model: sequelize.models.User,
          as: 'assigned_admin',
          attributes: ['id', 'username', 'email']
        }
      ]
    }).then(reports => {
      return reports.filter(report => report.isOverdue());
    });
  };

  Report.getReportsRequiringFollowUp = function() {
    return this.findAll({
      where: {
        follow_up_required: true,
        follow_up_date: { [sequelize.Sequelize.Op.lte]: new Date() }
      },
      include: [
        {
          model: sequelize.models.User,
          as: 'assigned_admin',
          attributes: ['id', 'username', 'email']
        }
      ]
    });
  };

  Report.getReportStats = async function(timeframe = '30d') {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe.replace('d', '')));

    const stats = await this.findAll({
      where: {
        created_at: { [sequelize.Sequelize.Op.gte]: startDate }
      },
      attributes: [
        'report_type',
        'severity',
        'status',
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.col('id')), 'count']
      ],
      group: ['report_type', 'severity', 'status'],
      raw: true
    });

    return stats;
  };

  Report.getTopReporters = function(limit = 10, timeframe = '30d') {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe.replace('d', '')));

    return this.findAll({
      where: {
        created_at: { [sequelize.Sequelize.Op.gte]: startDate }
      },
      attributes: [
        'reporter_user_id',
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.col('id')), 'report_count'],
        [sequelize.Sequelize.fn('AVG', sequelize.Sequelize.col('reporter_satisfaction')), 'avg_satisfaction']
      ],
      include: [{
        model: sequelize.models.User,
        as: 'reporter',
        attributes: ['id', 'username', 'reputation_score']
      }],
      group: ['reporter_user_id'],
      order: [[sequelize.Sequelize.literal('report_count'), 'DESC']],
      limit
    });
  };

  Report.autoDetectIssues = async function() {
    // This would implement automated detection algorithms
    // For now, just a placeholder that could detect patterns
    
    const suspiciousPatterns = await sequelize.query(`
      SELECT 
        reported_user_id,
        COUNT(*) as report_count,
        COUNT(DISTINCT reporter_user_id) as unique_reporters
      FROM reports 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
        AND status = 'pending'
      GROUP BY reported_user_id
      HAVING report_count >= 3 AND unique_reporters >= 2
    `, { type: sequelize.QueryTypes.SELECT });

    for (const pattern of suspiciousPatterns) {
      await this.create({
        reporter_user_id: 1, // System user
        reported_user_id: pattern.reported_user_id,
        report_type: 'other',
        report_category: 'user',
        title: 'Auto-detected suspicious activity',
        description: `User has received ${pattern.report_count} reports from ${pattern.unique_reporters} different users in the last 24 hours.`,
        severity: 'high',
        auto_detected: true,
        detection_confidence: 0.85
      });
    }
  };

  return Report;
};
