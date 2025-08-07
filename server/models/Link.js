const { DataTypes } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

module.exports = (sequelize) => {
  const Link = sequelize.define('Link', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        len: [5, 200]
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    original_url: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        isUrl: true
      }
    },
    tracked_url: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    short_url: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    utm_campaign: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    utm_source: {
      type: DataTypes.STRING(50),
      defaultValue: 'linkshare_platform',
      allowNull: false
    },
    utm_medium: {
      type: DataTypes.STRING(50),
      defaultValue: 'social_facebook',
      allowNull: false
    },
    utm_content: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    utm_term: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    category: {
      type: DataTypes.ENUM(
        'entertainment',
        'education',
        'technology',
        'business',
        'lifestyle',
        'health',
        'sports',
        'news',
        'gaming',
        'food',
        'travel',
        'fashion',
        'music',
        'art',
        'other'
      ),
      defaultValue: 'other',
      allowNull: false
    },
    tags: {
      type: DataTypes.JSON,
      defaultValue: [],
      allowNull: false
    },
    target_shares: {
      type: DataTypes.INTEGER,
      defaultValue: 10,
      allowNull: false,
      validate: {
        min: 1,
        max: 1000
      }
    },
    current_shares: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    verified_shares: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'active', 'completed', 'paused', 'expired', 'rejected'),
      defaultValue: 'pending',
      allowNull: false
    },
    priority_level: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      allowNull: false,
      validate: {
        min: 1,
        max: 10
      }
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    last_shared_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    thumbnail_url: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    og_title: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    og_description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    og_image: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    facebook_post_id: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    facebook_page_name: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    verification_requirements: {
      type: DataTypes.JSON,
      defaultValue: {
        min_clicks: 1,
        verification_window_hours: 24,
        require_screenshot: false,
        auto_verify: true
      },
      allowNull: false
    },
    performance_metrics: {
      type: DataTypes.JSON,
      defaultValue: {
        total_clicks: 0,
        unique_clicks: 0,
        click_through_rate: 0,
        engagement_rate: 0,
        conversion_rate: 0,
        average_time_to_share: 0
      },
      allowNull: false
    },
    geographic_targeting: {
      type: DataTypes.JSON,
      defaultValue: {
        countries: [],
        exclude_countries: [],
        languages: []
      },
      allowNull: false
    },
    sharing_instructions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    bonus_credits: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    is_featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    is_urgent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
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
    moderation_status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'flagged'),
      defaultValue: 'pending',
      allowNull: false
    },
    moderated_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    moderated_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'links',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['user_id']
      },
      {
        unique: true,
        fields: ['utm_campaign']
      },
      {
        fields: ['status']
      },
      {
        fields: ['category']
      },
      {
        fields: ['priority_level']
      },
      {
        fields: ['is_featured']
      },
      {
        fields: ['moderation_status']
      },
      {
        fields: ['created_at']
      },
      {
        fields: ['expires_at']
      }
    ],
    hooks: {
      beforeCreate: (link) => {
        // Generate unique UTM campaign ID
        if (!link.utm_campaign) {
          link.utm_campaign = `link_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
        }
        
        // Generate tracked URL
        link.generateTrackedUrl();
        
        // Set expiry date (default 30 days)
        if (!link.expires_at) {
          const expiryDate = new Date();
          expiryDate.setDate(expiryDate.getDate() + 30);
          link.expires_at = expiryDate;
        }
      },
      beforeUpdate: (link) => {
        // Update completion status
        if (link.verified_shares >= link.target_shares && link.status === 'active') {
          link.status = 'completed';
          link.completed_at = new Date();
        }
      }
    }
  });

  // Instance methods
  Link.prototype.generateTrackedUrl = function() {
    const url = new URL(this.original_url);
    
    // Add UTM parameters
    url.searchParams.set('utm_source', this.utm_source);
    url.searchParams.set('utm_medium', this.utm_medium);
    url.searchParams.set('utm_campaign', this.utm_campaign);
    
    if (this.utm_content) {
      url.searchParams.set('utm_content', this.utm_content);
    }
    
    if (this.utm_term) {
      url.searchParams.set('utm_term', this.utm_term);
    }
    
    // Add timestamp for uniqueness
    url.searchParams.set('utm_timestamp', Date.now().toString());
    
    this.tracked_url = url.toString();
  };

  Link.prototype.isActive = function() {
    return this.status === 'active' && 
           this.moderation_status === 'approved' &&
           (!this.expires_at || new Date() < new Date(this.expires_at));
  };

  Link.prototype.isExpired = function() {
    return this.expires_at && new Date() >= new Date(this.expires_at);
  };

  Link.prototype.getProgress = function() {
    return Math.min(100, Math.round((this.verified_shares / this.target_shares) * 100));
  };

  Link.prototype.getRemainingShares = function() {
    return Math.max(0, this.target_shares - this.verified_shares);
  };

  Link.prototype.canBeShared = function() {
    return this.isActive() && this.verified_shares < this.target_shares;
  };

  Link.prototype.incrementShare = async function(verified = false) {
    this.current_shares += 1;
    
    if (verified) {
      this.verified_shares += 1;
    }
    
    this.last_shared_at = new Date();
    
    // Check if completed
    if (this.verified_shares >= this.target_shares) {
      this.status = 'completed';
      this.completed_at = new Date();
    }
    
    await this.save();
  };

  Link.prototype.updatePerformanceMetrics = async function(metrics) {
    this.performance_metrics = {
      ...this.performance_metrics,
      ...metrics
    };
    await this.save();
  };

  Link.prototype.approve = async function(moderatorId, notes = null) {
    this.moderation_status = 'approved';
    this.status = 'active';
    this.moderated_by = moderatorId;
    this.moderated_at = new Date();
    
    if (notes) {
      this.admin_notes = notes;
    }
    
    await this.save();
  };

  Link.prototype.reject = async function(moderatorId, reason) {
    this.moderation_status = 'rejected';
    this.status = 'rejected';
    this.moderated_by = moderatorId;
    this.moderated_at = new Date();
    this.rejection_reason = reason;
    
    await this.save();
  };

  Link.prototype.pause = async function() {
    this.status = 'paused';
    await this.save();
  };

  Link.prototype.resume = async function() {
    if (this.moderation_status === 'approved' && !this.isExpired()) {
      this.status = 'active';
      await this.save();
    }
  };

  Link.prototype.extend = async function(days) {
    if (this.expires_at) {
      const newExpiry = new Date(this.expires_at);
      newExpiry.setDate(newExpiry.getDate() + days);
      this.expires_at = newExpiry;
    } else {
      const newExpiry = new Date();
      newExpiry.setDate(newExpiry.getDate() + days);
      this.expires_at = newExpiry;
    }
    
    await this.save();
  };

  // Class methods
  Link.getAvailableLinks = function(userId = null, options = {}) {
    const where = {
      status: 'active',
      moderation_status: 'approved',
      [sequelize.Sequelize.Op.or]: [
        { expires_at: null },
        { expires_at: { [sequelize.Sequelize.Op.gt]: new Date() } }
      ]
    };
    
    // Exclude user's own links
    if (userId) {
      where.user_id = { [sequelize.Sequelize.Op.ne]: userId };
    }
    
    // Category filter
    if (options.category) {
      where.category = options.category;
    }
    
    // Priority filter
    if (options.minPriority) {
      where.priority_level = { [sequelize.Sequelize.Op.gte]: options.minPriority };
    }
    
    return this.findAll({
      where,
      include: [{
        model: sequelize.models.User,
        as: 'owner',
        attributes: ['id', 'username', 'reputation_score']
      }],
      order: [
        ['is_featured', 'DESC'],
        ['is_urgent', 'DESC'],
        ['priority_level', 'DESC'],
        ['created_at', 'DESC']
      ],
      limit: options.limit || 50
    });
  };

  Link.getPendingModeration = function() {
    return this.findAll({
      where: {
        moderation_status: 'pending'
      },
      include: [{
        model: sequelize.models.User,
        as: 'owner',
        attributes: ['id', 'username', 'email', 'reputation_score']
      }],
      order: [['created_at', 'ASC']]
    });
  };

  Link.getExpiredLinks = function() {
    return this.findAll({
      where: {
        status: { [sequelize.Sequelize.Op.in]: ['active', 'pending'] },
        expires_at: { [sequelize.Sequelize.Op.lt]: new Date() }
      }
    });
  };

  Link.getTopPerformingLinks = function(limit = 10) {
    return this.findAll({
      where: {
        status: 'completed'
      },
      order: [
        [sequelize.Sequelize.literal('performance_metrics->"$.click_through_rate"'), 'DESC'],
        ['verified_shares', 'DESC']
      ],
      limit,
      include: [{
        model: sequelize.models.User,
        as: 'owner',
        attributes: ['id', 'username']
      }]
    });
  };

  return Link;
};