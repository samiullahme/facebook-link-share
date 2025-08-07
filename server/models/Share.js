const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Share = sequelize.define('Share', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    link_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'links',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    sharer_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    verification_method: {
      type: DataTypes.ENUM('utm_tracking', 'screenshot', 'manual', 'api', 'honor_system'),
      defaultValue: 'utm_tracking',
      allowNull: false
    },
    verification_status: {
      type: DataTypes.ENUM('pending', 'verified', 'rejected', 'expired'),
      defaultValue: 'pending',
      allowNull: false
    },
    verification_data: {
      type: DataTypes.JSON,
      defaultValue: {
        clicks: 0,
        unique_clicks: 0,
        first_click_at: null,
        last_click_at: null,
        user_agent: null,
        ip_address: null,
        referrer: null,
        screenshot_url: null,
        facebook_share_url: null,
        verification_score: 0
      },
      allowNull: false
    },
    shared_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false
    },
    verified_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    credits_earned: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      allowNull: false
    },
    bonus_credits: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    platform: {
      type: DataTypes.ENUM('facebook', 'twitter', 'linkedin', 'instagram', 'other'),
      defaultValue: 'facebook',
      allowNull: false
    },
    share_type: {
      type: DataTypes.ENUM('post', 'story', 'message', 'comment', 'group'),
      defaultValue: 'post',
      allowNull: false
    },
    audience_type: {
      type: DataTypes.ENUM('public', 'friends', 'custom', 'private'),
      allowNull: true
    },
    engagement_metrics: {
      type: DataTypes.JSON,
      defaultValue: {
        likes: 0,
        comments: 0,
        shares: 0,
        reactions: 0,
        reach: 0,
        impressions: 0
      },
      allowNull: false
    },
    geographic_data: {
      type: DataTypes.JSON,
      defaultValue: {
        country: null,
        region: null,
        city: null,
        timezone: null,
        language: null
      },
      allowNull: false
    },
    device_info: {
      type: DataTypes.JSON,
      defaultValue: {
        device_type: null,
        browser: null,
        os: null,
        screen_resolution: null,
        is_mobile: false
      },
      allowNull: false
    },
    quality_score: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 1.00,
      allowNull: false,
      validate: {
        min: 0,
        max: 5.00
      }
    },
    fraud_indicators: {
      type: DataTypes.JSON,
      defaultValue: {
        suspicious_timing: false,
        duplicate_ip: false,
        bot_detected: false,
        vpn_detected: false,
        unusual_pattern: false,
        risk_score: 0
      },
      allowNull: false
    },
    admin_notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    verified_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    verification_attempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    last_verification_attempt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'shares',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['link_id']
      },
      {
        fields: ['sharer_user_id']
      },
      {
        fields: ['verification_status']
      },
      {
        fields: ['verification_method']
      },
      {
        fields: ['shared_at']
      },
      {
        fields: ['verified_at']
      },
      {
        fields: ['expires_at']
      },
      {
        unique: true,
        fields: ['link_id', 'sharer_user_id']
      }
    ],
    hooks: {
      beforeCreate: (share) => {
        // Set expiry date based on verification window
        if (!share.expires_at) {
          const expiryDate = new Date();
          const verificationHours = parseInt(process.env.VERIFICATION_WINDOW_HOURS) || 24;
          expiryDate.setHours(expiryDate.getHours() + verificationHours);
          share.expires_at = expiryDate;
        }
      },
      afterCreate: async (share) => {
        // Update link's current shares count
        const link = await sequelize.models.Link.findByPk(share.link_id);
        if (link) {
          await link.increment('current_shares');
        }
      },
      afterUpdate: async (share) => {
        // Update verified shares count when status changes to verified
        if (share.changed('verification_status') && share.verification_status === 'verified') {
          const link = await sequelize.models.Link.findByPk(share.link_id);
          if (link) {
            await link.increment('verified_shares');
            
            // Update user statistics
            const user = await sequelize.models.User.findByPk(share.sharer_user_id);
            if (user) {
              await user.incrementSharesCompleted();
            }
            
            // Update link owner's received shares
            const linkOwner = await sequelize.models.User.findByPk(link.user_id);
            if (linkOwner) {
              await linkOwner.incrementSharesReceived();
            }
          }
        }
      }
    }
  });

  // Instance methods
  Share.prototype.isExpired = function() {
    return this.expires_at && new Date() >= new Date(this.expires_at);
  };

  Share.prototype.canBeVerified = function() {
    return this.verification_status === 'pending' && !this.isExpired();
  };

  Share.prototype.verify = async function(verificationData = {}, verifiedBy = null) {
    if (!this.canBeVerified()) {
      throw new Error('Share cannot be verified');
    }

    this.verification_status = 'verified';
    this.verified_at = new Date();
    this.verified_by = verifiedBy;
    
    // Update verification data
    this.verification_data = {
      ...this.verification_data,
      ...verificationData,
      verification_score: this.calculateVerificationScore(verificationData)
    };

    await this.save();
    return this;
  };

  Share.prototype.reject = async function(reason, rejectedBy = null) {
    this.verification_status = 'rejected';
    this.rejection_reason = reason;
    this.verified_by = rejectedBy;
    
    await this.save();
    return this;
  };

  Share.prototype.calculateVerificationScore = function(data) {
    let score = 0;
    
    // Base score for having clicks
    if (data.clicks > 0) score += 30;
    if (data.unique_clicks > 0) score += 20;
    
    // Time-based scoring
    if (data.first_click_at && data.last_click_at) {
      const timeDiff = new Date(data.last_click_at) - new Date(data.first_click_at);
      const minutes = timeDiff / (1000 * 60);
      
      // Reasonable time between clicks indicates genuine sharing
      if (minutes > 5 && minutes < 1440) { // 5 minutes to 24 hours
        score += 25;
      }
    }
    
    // Device diversity
    if (data.user_agent && !data.user_agent.includes('bot')) {
      score += 15;
    }
    
    // Fraud indicators reduce score
    if (this.fraud_indicators.bot_detected) score -= 50;
    if (this.fraud_indicators.suspicious_timing) score -= 20;
    if (this.fraud_indicators.duplicate_ip) score -= 15;
    if (this.fraud_indicators.vpn_detected) score -= 10;
    
    return Math.max(0, Math.min(100, score));
  };

  Share.prototype.updateEngagementMetrics = async function(metrics) {
    this.engagement_metrics = {
      ...this.engagement_metrics,
      ...metrics
    };
    
    // Update quality score based on engagement
    this.quality_score = this.calculateQualityScore();
    
    await this.save();
  };

  Share.prototype.calculateQualityScore = function() {
    const engagement = this.engagement_metrics;
    let score = 1.0;
    
    // Engagement-based scoring
    if (engagement.likes > 0) score += 0.5;
    if (engagement.comments > 0) score += 0.7;
    if (engagement.shares > 0) score += 1.0;
    if (engagement.reactions > 0) score += 0.3;
    
    // Reach-based scoring
    if (engagement.reach > 10) score += 0.5;
    if (engagement.reach > 50) score += 0.5;
    if (engagement.reach > 100) score += 0.5;
    
    return Math.min(5.0, score);
  };

  Share.prototype.recordClick = async function(clickData) {
    const data = this.verification_data;
    
    data.clicks = (data.clicks || 0) + 1;
    
    // Track unique clicks by IP
    if (clickData.ip_address && data.ip_address !== clickData.ip_address) {
      data.unique_clicks = (data.unique_clicks || 0) + 1;
      data.ip_address = clickData.ip_address;
    }
    
    // Update timestamps
    if (!data.first_click_at) {
      data.first_click_at = new Date();
    }
    data.last_click_at = new Date();
    
    // Store additional data
    if (clickData.user_agent) data.user_agent = clickData.user_agent;
    if (clickData.referrer) data.referrer = clickData.referrer;
    
    this.verification_data = data;
    
    // Auto-verify if minimum clicks reached
    const minClicks = parseInt(process.env.MIN_CLICKS_FOR_VERIFICATION) || 1;
    if (data.clicks >= minClicks && this.verification_status === 'pending') {
      await this.verify({ clicks: data.clicks, unique_clicks: data.unique_clicks });
    } else {
      await this.save();
    }
  };

  Share.prototype.detectFraud = function() {
    const indicators = { ...this.fraud_indicators };
    let riskScore = 0;
    
    // Check timing patterns
    if (this.verification_data.first_click_at && this.verification_data.last_click_at) {
      const timeDiff = new Date(this.verification_data.last_click_at) - new Date(this.verification_data.first_click_at);
      const seconds = timeDiff / 1000;
      
      if (seconds < 5) {
        indicators.suspicious_timing = true;
        riskScore += 30;
      }
    }
    
    // Check for bot patterns
    if (this.verification_data.user_agent) {
      const botPatterns = ['bot', 'crawler', 'spider', 'scraper'];
      if (botPatterns.some(pattern => this.verification_data.user_agent.toLowerCase().includes(pattern))) {
        indicators.bot_detected = true;
        riskScore += 50;
      }
    }
    
    // Check click-to-unique-click ratio
    if (this.verification_data.clicks > 0 && this.verification_data.unique_clicks > 0) {
      const ratio = this.verification_data.clicks / this.verification_data.unique_clicks;
      if (ratio > 10) {
        indicators.unusual_pattern = true;
        riskScore += 25;
      }
    }
    
    indicators.risk_score = riskScore;
    this.fraud_indicators = indicators;
    
    return riskScore;
  };

  Share.prototype.getTotalCredits = function() {
    return this.credits_earned + this.bonus_credits;
  };

  // Class methods
  Share.getPendingVerification = function(options = {}) {
    const where = {
      verification_status: 'pending',
      expires_at: { [sequelize.Sequelize.Op.gt]: new Date() }
    };
    
    if (options.method) {
      where.verification_method = options.method;
    }
    
    return this.findAll({
      where,
      include: [
        {
          model: sequelize.models.User,
          as: 'sharer',
          attributes: ['id', 'username', 'reputation_score']
        },
        {
          model: sequelize.models.Link,
          as: 'link',
          attributes: ['id', 'title', 'original_url']
        }
      ],
      order: [['shared_at', 'ASC']],
      limit: options.limit || 100
    });
  };

  Share.getExpiredShares = function() {
    return this.findAll({
      where: {
        verification_status: 'pending',
        expires_at: { [sequelize.Sequelize.Op.lt]: new Date() }
      }
    });
  };

  Share.getUserShares = function(userId, options = {}) {
    const where = { sharer_user_id: userId };
    
    if (options.status) {
      where.verification_status = options.status;
    }
    
    return this.findAll({
      where,
      include: [{
        model: sequelize.models.Link,
        as: 'link',
        attributes: ['id', 'title', 'original_url', 'status'],
        include: [{
          model: sequelize.models.User,
          as: 'owner',
          attributes: ['id', 'username']
        }]
      }],
      order: [['shared_at', 'DESC']],
      limit: options.limit || 50
    });
  };

  Share.getSharesForLink = function(linkId, options = {}) {
    const where = { link_id: linkId };
    
    if (options.status) {
      where.verification_status = options.status;
    }
    
    return this.findAll({
      where,
      include: [{
        model: sequelize.models.User,
        as: 'sharer',
        attributes: ['id', 'username', 'reputation_score']
      }],
      order: [['shared_at', 'DESC']]
    });
  };

  Share.getTopSharers = function(limit = 10, timeframe = 'all') {
    const where = {
      verification_status: 'verified'
    };
    
    if (timeframe !== 'all') {
      const date = new Date();
      if (timeframe === 'week') {
        date.setDate(date.getDate() - 7);
      } else if (timeframe === 'month') {
        date.setMonth(date.getMonth() - 1);
      }
      where.verified_at = { [sequelize.Sequelize.Op.gte]: date };
    }
    
    return this.findAll({
      where,
      attributes: [
        'sharer_user_id',
        [sequelize.Sequelize.fn('COUNT', sequelize.Sequelize.col('id')), 'share_count'],
        [sequelize.Sequelize.fn('SUM', sequelize.Sequelize.col('credits_earned')), 'total_credits'],
        [sequelize.Sequelize.fn('AVG', sequelize.Sequelize.col('quality_score')), 'avg_quality']
      ],
      include: [{
        model: sequelize.models.User,
        as: 'sharer',
        attributes: ['id', 'username', 'reputation_score']
      }],
      group: ['sharer_user_id'],
      order: [[sequelize.Sequelize.literal('share_count'), 'DESC']],
      limit
    });
  };

  return Share;
};