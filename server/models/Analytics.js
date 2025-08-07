const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Analytics = sequelize.define('Analytics', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    event_type: {
      type: DataTypes.ENUM(
        'page_view', 'user_registration', 'user_login', 'link_submission', 
        'link_share', 'link_click', 'verification_completed', 'subscription_created',
        'subscription_upgraded', 'subscription_cancelled', 'payment_completed',
        'report_submitted', 'admin_action', 'api_call', 'error_occurred'
      ),
      allowNull: false
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    link_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'links',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    share_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'shares',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    session_id: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    ip_address: {
      type: DataTypes.STRING(45),
      allowNull: true
    },
    user_agent: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    referrer: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    page_url: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    utm_source: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    utm_medium: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    utm_campaign: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    utm_term: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    utm_content: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    event_data: {
      type: DataTypes.JSON,
      defaultValue: {},
      allowNull: false
    },
    device_info: {
      type: DataTypes.JSON,
      defaultValue: {
        device_type: null,
        browser: null,
        browser_version: null,
        os: null,
        os_version: null,
        screen_resolution: null,
        viewport_size: null,
        is_mobile: false,
        is_tablet: false,
        is_desktop: false
      },
      allowNull: false
    },
    geographic_data: {
      type: DataTypes.JSON,
      defaultValue: {
        country: null,
        country_code: null,
        region: null,
        city: null,
        latitude: null,
        longitude: null,
        timezone: null,
        language: null,
        currency: null
      },
      allowNull: false
    },
    performance_metrics: {
      type: DataTypes.JSON,
      defaultValue: {
        page_load_time: null,
        dom_ready_time: null,
        first_paint_time: null,
        largest_contentful_paint: null,
        cumulative_layout_shift: null,
        first_input_delay: null
      },
      allowNull: false
    },
    conversion_data: {
      type: DataTypes.JSON,
      defaultValue: {
        funnel_step: null,
        conversion_type: null,
        conversion_value: null,
        attribution_model: null,
        time_to_conversion: null
      },
      allowNull: false
    },
    error_details: {
      type: DataTypes.JSON,
      defaultValue: {
        error_type: null,
        error_message: null,
        stack_trace: null,
        error_code: null,
        severity: null
      },
      allowNull: false
    },
    business_metrics: {
      type: DataTypes.JSON,
      defaultValue: {
        revenue: 0,
        credits_earned: 0,
        credits_spent: 0,
        subscription_tier: null,
        feature_used: null,
        engagement_score: 0
      },
      allowNull: false
    },
    timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false
    },
    processed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    processed_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    batch_id: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }, {
    tableName: 'analytics',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['event_type']
      },
      {
        fields: ['user_id']
      },
      {
        fields: ['link_id']
      },
      {
        fields: ['share_id']
      },
      {
        fields: ['timestamp']
      },
      {
        fields: ['session_id']
      },
      {
        fields: ['ip_address']
      },
      {
        fields: ['utm_source', 'utm_medium', 'utm_campaign']
      },
      {
        fields: ['processed']
      },
      {
        fields: ['batch_id']
      },
      {
        fields: ['event_type', 'timestamp']
      }
    ],
    hooks: {
      beforeCreate: (analytics) => {
        // Generate session ID if not provided
        if (!analytics.session_id) {
          analytics.session_id = require('crypto').randomBytes(16).toString('hex');
        }
        
        // Parse user agent for device info
        if (analytics.user_agent && !analytics.device_info.browser) {
          analytics.device_info = {
            ...analytics.device_info,
            ...Analytics.parseUserAgent(analytics.user_agent)
          };
        }
      }
    }
  });

  // Instance methods
  Analytics.prototype.markAsProcessed = async function(batchId = null) {
    this.processed = true;
    this.processed_at = new Date();
    if (batchId) {
      this.batch_id = batchId;
    }
    await this.save();
  };

  Analytics.prototype.updateConversionData = async function(conversionData) {
    this.conversion_data = {
      ...this.conversion_data,
      ...conversionData
    };
    await this.save();
  };

  Analytics.prototype.addBusinessMetrics = async function(metrics) {
    this.business_metrics = {
      ...this.business_metrics,
      ...metrics
    };
    await this.save();
  };

  Analytics.prototype.getEventAge = function() {
    return Date.now() - new Date(this.timestamp).getTime();
  };

  Analytics.prototype.isRecentEvent = function(minutes = 30) {
    const ageInMinutes = this.getEventAge() / (1000 * 60);
    return ageInMinutes <= minutes;
  };

  // Class methods
  Analytics.track = async function(eventType, data = {}) {
    const {
      userId = null,
      linkId = null,
      shareId = null,
      sessionId = null,
      ipAddress = null,
      userAgent = null,
      referrer = null,
      pageUrl = null,
      utmParams = {},
      eventData = {},
      deviceInfo = {},
      geoData = {},
      performanceMetrics = {},
      conversionData = {},
      errorDetails = {},
      businessMetrics = {}
    } = data;

    return await this.create({
      event_type: eventType,
      user_id: userId,
      link_id: linkId,
      share_id: shareId,
      session_id: sessionId,
      ip_address: ipAddress,
      user_agent: userAgent,
      referrer: referrer,
      page_url: pageUrl,
      utm_source: utmParams.source,
      utm_medium: utmParams.medium,
      utm_campaign: utmParams.campaign,
      utm_term: utmParams.term,
      utm_content: utmParams.content,
      event_data: eventData,
      device_info: deviceInfo,
      geographic_data: geoData,
      performance_metrics: performanceMetrics,
      conversion_data: conversionData,
      error_details: errorDetails,
      business_metrics: businessMetrics
    });
  };

  Analytics.getEventsByType = function(eventType, options = {}) {
    const where = { event_type: eventType };
    
    if (options.startDate) {
      where.timestamp = { [sequelize.Sequelize.Op.gte]: options.startDate };
    }
    
    if (options.endDate) {
      if (where.timestamp) {
        where.timestamp[sequelize.Sequelize.Op.lte] = options.endDate;
      } else {
        where.timestamp = { [sequelize.Sequelize.Op.lte]: options.endDate };
      }
    }
    
    if (options.userId) {
      where.user_id = options.userId;
    }
    
    return this.findAll({
      where,
      order: [['timestamp', 'DESC']],
      limit: options.limit || 1000
    });
  };

  Analytics.getDashboardMetrics = async function(timeframe = '24h') {
    const startDate = new Date();
    
    switch (timeframe) {
      case '1h':
        startDate.setHours(startDate.getHours() - 1);
        break;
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
        startDate.setDate(startDate.getDate() - 1);
    }

    const metrics = await this.findAll({
      where: {
        timestamp: { [sequelize.Sequelize.Op.gte]: startDate }
      },
      attributes: [
        'event_type',
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.col('id')), 'count'],
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.fn('DISTINCT', sequelize.Sequelize.col('user_id'))), 'unique_users'],
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.fn('DISTINCT', sequelize.Sequelize.col('session_id'))), 'unique_sessions']
      ],
      group: ['event_type'],
      raw: true
    });

    return metrics.reduce((acc, metric) => {
      acc[metric.event_type] = {
        count: parseInt(metric.count),
        unique_users: parseInt(metric.unique_users),
        unique_sessions: parseInt(metric.unique_sessions)
      };
      return acc;
    }, {});
  };

  Analytics.getConversionFunnel = async function(timeframe = '7d') {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe.replace('d', '')));

    const funnelSteps = [
      'page_view',
      'user_registration',
      'link_submission',
      'link_share',
      'verification_completed'
    ];

    const results = {};
    
    for (const step of funnelSteps) {
      const count = await this.count({
        where: {
          event_type: step,
          timestamp: { [sequelize.Sequelize.Op.gte]: startDate }
        },
        distinct: true,
        col: 'user_id'
      });
      results[step] = count;
    }

    return results;
  };

  Analytics.getTopReferrers = function(limit = 10, timeframe = '7d') {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe.replace('d', '')));

    return this.findAll({
      where: {
        event_type: 'page_view',
        timestamp: { [sequelize.Sequelize.Op.gte]: startDate },
        referrer: { [sequelize.Sequelize.Op.ne]: null }
      },
      attributes: [
        'referrer',
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.col('id')), 'visits'],
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.fn('DISTINCT', sequelize.Sequelize.col('user_id'))), 'unique_visitors']
      ],
      group: ['referrer'],
      order: [[sequelize.Sequelize.literal('visits'), 'DESC']],
      limit,
      raw: true
    });
  };

  Analytics.getDeviceStats = function(timeframe = '7d') {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe.replace('d', '')));

    return this.findAll({
      where: {
        event_type: 'page_view',
        timestamp: { [sequelize.Sequelize.Op.gte]: startDate }
      },
      attributes: [
        [sequelize.Sequelize.literal("JSON_EXTRACT(device_info, '$.device_type')"), 'device_type'],
        [sequelize.Sequelize.literal("JSON_EXTRACT(device_info, '$.browser')"), 'browser'],
        [sequelize.Sequelize.literal("JSON_EXTRACT(device_info, '$.os')"), 'os'],
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.col('id')), 'count']
      ],
      group: [
        sequelize.Sequelize.literal("JSON_EXTRACT(device_info, '$.device_type')"),
        sequelize.Sequelize.literal("JSON_EXTRACT(device_info, '$.browser')"),
        sequelize.Sequelize.literal("JSON_EXTRACT(device_info, '$.os')")
      ],
      order: [[sequelize.Sequelize.literal('count'), 'DESC']],
      raw: true
    });
  };

  Analytics.getGeographicStats = function(timeframe = '7d') {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe.replace('d', '')));

    return this.findAll({
      where: {
        event_type: 'page_view',
        timestamp: { [sequelize.Sequelize.Op.gte]: startDate }
      },
      attributes: [
        [sequelize.Sequelize.literal("JSON_EXTRACT(geographic_data, '$.country')"), 'country'],
        [sequelize.Sequelize.literal("JSON_EXTRACT(geographic_data, '$.region')"), 'region'],
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.col('id')), 'visitors'],
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.fn('DISTINCT', sequelize.Sequelize.col('user_id'))), 'unique_visitors']
      ],
      group: [
        sequelize.Sequelize.literal("JSON_EXTRACT(geographic_data, '$.country')"),
        sequelize.Sequelize.literal("JSON_EXTRACT(geographic_data, '$.region')")
      ],
      order: [[sequelize.Sequelize.literal('visitors'), 'DESC']],
      limit: 50,
      raw: true
    });
  };

  Analytics.getUTMPerformance = function(timeframe = '7d') {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe.replace('d', '')));

    return this.findAll({
      where: {
        timestamp: { [sequelize.Sequelize.Op.gte]: startDate },
        utm_source: { [sequelize.Sequelize.Op.ne]: null }
      },
      attributes: [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.col('id')), 'events'],
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.fn('DISTINCT', sequelize.Sequelize.col('user_id'))), 'unique_users'],
        [sequelize.Sequelize.fn('SUM', sequelize.Sequelize.literal("JSON_EXTRACT(business_metrics, '$.revenue')"), 'total_revenue')]
      ],
      group: ['utm_source', 'utm_medium', 'utm_campaign'],
      order: [[sequelize.Sequelize.literal('events'), 'DESC']],
      raw: true
    });
  };

  Analytics.getErrorAnalytics = function(timeframe = '24h') {
    const startDate = new Date();
    
    if (timeframe.includes('h')) {
      startDate.setHours(startDate.getHours() - parseInt(timeframe.replace('h', '')));
    } else {
      startDate.setDate(startDate.getDate() - parseInt(timeframe.replace('d', '')));
    }

    return this.findAll({
      where: {
        event_type: 'error_occurred',
        timestamp: { [sequelize.Sequelize.Op.gte]: startDate }
      },
      attributes: [
        [sequelize.Sequelize.literal("JSON_EXTRACT(error_details, '$.error_type')"), 'error_type'],
        [sequelize.Sequelize.literal("JSON_EXTRACT(error_details, '$.severity')"), 'severity'],
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.col('id')), 'count'],
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.fn('DISTINCT', sequelize.Sequelize.col('user_id'))), 'affected_users']
      ],
      group: [
        sequelize.Sequelize.literal("JSON_EXTRACT(error_details, '$.error_type')"),
        sequelize.Sequelize.literal("JSON_EXTRACT(error_details, '$.severity')")
      ],
      order: [[sequelize.Sequelize.literal('count'), 'DESC']],
      raw: true
    });
  };

  Analytics.parseUserAgent = function(userAgent) {
    // Simple user agent parsing - in production, use a library like 'ua-parser-js'
    const info = {
      browser: null,
      browser_version: null,
      os: null,
      os_version: null,
      device_type: 'desktop',
      is_mobile: false,
      is_tablet: false,
      is_desktop: true
    };

    if (!userAgent) return info;

    const ua = userAgent.toLowerCase();

    // Detect mobile/tablet
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
      info.device_type = 'mobile';
      info.is_mobile = true;
      info.is_desktop = false;
    } else if (ua.includes('tablet') || ua.includes('ipad')) {
      info.device_type = 'tablet';
      info.is_tablet = true;
      info.is_desktop = false;
    }

    // Detect browser
    if (ua.includes('chrome')) {
      info.browser = 'Chrome';
    } else if (ua.includes('firefox')) {
      info.browser = 'Firefox';
    } else if (ua.includes('safari') && !ua.includes('chrome')) {
      info.browser = 'Safari';
    } else if (ua.includes('edge')) {
      info.browser = 'Edge';
    } else if (ua.includes('opera')) {
      info.browser = 'Opera';
    }

    // Detect OS
    if (ua.includes('windows')) {
      info.os = 'Windows';
    } else if (ua.includes('mac')) {
      info.os = 'macOS';
    } else if (ua.includes('linux')) {
      info.os = 'Linux';
    } else if (ua.includes('android')) {
      info.os = 'Android';
    } else if (ua.includes('ios') || ua.includes('iphone') || ua.includes('ipad')) {
      info.os = 'iOS';
    }

    return info;
  };

  Analytics.cleanupOldData = async function(daysToKeep = 90) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const deletedCount = await this.destroy({
      where: {
        timestamp: { [sequelize.Sequelize.Op.lt]: cutoffDate },
        processed: true
      }
    });

    return deletedCount;
  };

  return Analytics;
};