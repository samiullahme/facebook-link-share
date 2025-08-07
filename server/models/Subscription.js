const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Subscription = sequelize.define('Subscription', {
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
    plan_type: {
      type: DataTypes.ENUM('free', 'basic', 'premium', 'pro'),
      defaultValue: 'free',
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('active', 'cancelled', 'expired', 'suspended'),
      defaultValue: 'active',
      allowNull: false
    },
    daily_link_limit: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 3
    },
    monthly_link_limit: {
      type: DataTypes.INTEGER,
      allowNull: true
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
    features: {
      type: DataTypes.JSON,
      defaultValue: {
        analytics_access: false,
        priority_support: false,
        custom_utm_params: false,
        bulk_upload: false,
        advanced_reporting: false,
        api_access: false,
        white_label: false
      },
      allowNull: false
    },
    price_paid: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00,
      allowNull: false
    },
    currency: {
      type: DataTypes.STRING(3),
      defaultValue: 'USD',
      allowNull: false
    },
    billing_cycle: {
      type: DataTypes.ENUM('monthly', 'yearly', 'lifetime'),
      allowNull: true
    },
    started_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    cancelled_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    auto_renew: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    payment_method: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    payment_provider: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    payment_provider_id: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    last_payment_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    next_payment_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    trial_ends_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    usage_stats: {
      type: DataTypes.JSON,
      defaultValue: {
        links_submitted_this_month: 0,
        shares_received_this_month: 0,
        last_reset_date: new Date().toISOString().split('T')[0]
      },
      allowNull: false
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'subscriptions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['user_id']
      },
      {
        fields: ['plan_type']
      },
      {
        fields: ['status']
      },
      {
        fields: ['expires_at']
      },
      {
        fields: ['payment_provider_id']
      }
    ],
    hooks: {
      beforeCreate: (subscription) => {
        // Set limits based on plan type
        subscription.setLimitsByPlan();
      },
      beforeUpdate: (subscription) => {
        if (subscription.changed('plan_type')) {
          subscription.setLimitsByPlan();
        }
      }
    }
  });

  // Instance methods
  Subscription.prototype.setLimitsByPlan = function() {
    const planLimits = {
      free: {
        daily_link_limit: parseInt(process.env.FREE_TIER_DAILY_LINKS) || 3,
        monthly_link_limit: 90,
        priority_level: 1,
        features: {
          analytics_access: false,
          priority_support: false,
          custom_utm_params: false,
          bulk_upload: false,
          advanced_reporting: false,
          api_access: false,
          white_label: false
        }
      },
      basic: {
        daily_link_limit: parseInt(process.env.BASIC_TIER_DAILY_LINKS) || 10,
        monthly_link_limit: 300,
        priority_level: 3,
        features: {
          analytics_access: true,
          priority_support: false,
          custom_utm_params: true,
          bulk_upload: false,
          advanced_reporting: false,
          api_access: false,
          white_label: false
        }
      },
      premium: {
        daily_link_limit: parseInt(process.env.PREMIUM_TIER_DAILY_LINKS) || 50,
        monthly_link_limit: 1500,
        priority_level: 7,
        features: {
          analytics_access: true,
          priority_support: true,
          custom_utm_params: true,
          bulk_upload: true,
          advanced_reporting: true,
          api_access: false,
          white_label: false
        }
      },
      pro: {
        daily_link_limit: parseInt(process.env.PRO_TIER_DAILY_LINKS) || 200,
        monthly_link_limit: 6000,
        priority_level: 10,
        features: {
          analytics_access: true,
          priority_support: true,
          custom_utm_params: true,
          bulk_upload: true,
          advanced_reporting: true,
          api_access: true,
          white_label: true
        }
      }
    };

    const limits = planLimits[this.plan_type] || planLimits.free;
    
    this.daily_link_limit = limits.daily_link_limit;
    this.monthly_link_limit = limits.monthly_link_limit;
    this.priority_level = limits.priority_level;
    this.features = { ...this.features, ...limits.features };
  };

  Subscription.prototype.isActive = function() {
    if (this.status !== 'active') return false;
    if (!this.expires_at) return true; // Lifetime or free plan
    return new Date() < new Date(this.expires_at);
  };

  Subscription.prototype.isExpired = function() {
    if (!this.expires_at) return false;
    return new Date() >= new Date(this.expires_at);
  };

  Subscription.prototype.daysUntilExpiry = function() {
    if (!this.expires_at) return null;
    const now = new Date();
    const expiry = new Date(this.expires_at);
    const diffTime = expiry - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  Subscription.prototype.canUseFeature = function(featureName) {
    return this.isActive() && this.features[featureName] === true;
  };

  Subscription.prototype.getRemainingDailyLinks = function(user) {
    if (!this.isActive()) return 0;
    return Math.max(0, this.daily_link_limit - (user.daily_links_used_today || 0));
  };

  Subscription.prototype.getRemainingMonthlyLinks = function() {
    if (!this.isActive()) return 0;
    
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const lastResetMonth = this.usage_stats.last_reset_date?.slice(0, 7);
    
    // Reset monthly usage if we're in a new month
    if (currentMonth !== lastResetMonth) {
      this.usage_stats.links_submitted_this_month = 0;
      this.usage_stats.shares_received_this_month = 0;
      this.usage_stats.last_reset_date = new Date().toISOString().split('T')[0];
    }
    
    return Math.max(0, this.monthly_link_limit - this.usage_stats.links_submitted_this_month);
  };

  Subscription.prototype.incrementMonthlyUsage = async function(type = 'links') {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const lastResetMonth = this.usage_stats.last_reset_date?.slice(0, 7);
    
    // Reset if new month
    if (currentMonth !== lastResetMonth) {
      this.usage_stats.links_submitted_this_month = 0;
      this.usage_stats.shares_received_this_month = 0;
      this.usage_stats.last_reset_date = new Date().toISOString().split('T')[0];
    }
    
    if (type === 'links') {
      this.usage_stats.links_submitted_this_month += 1;
    } else if (type === 'shares') {
      this.usage_stats.shares_received_this_month += 1;
    }
    
    await this.save();
  };

  Subscription.prototype.cancel = async function(reason = null) {
    this.status = 'cancelled';
    this.cancelled_at = new Date();
    this.auto_renew = false;
    if (reason) {
      this.notes = (this.notes || '') + `\nCancelled: ${reason}`;
    }
    await this.save();
  };

  Subscription.prototype.renew = async function(duration = 'monthly') {
    const now = new Date();
    const currentExpiry = this.expires_at ? new Date(this.expires_at) : now;
    
    let newExpiry;
    if (duration === 'monthly') {
      newExpiry = new Date(Math.max(now, currentExpiry));
      newExpiry.setMonth(newExpiry.getMonth() + 1);
    } else if (duration === 'yearly') {
      newExpiry = new Date(Math.max(now, currentExpiry));
      newExpiry.setFullYear(newExpiry.getFullYear() + 1);
    }
    
    this.expires_at = newExpiry;
    this.status = 'active';
    this.last_payment_date = now;
    
    if (duration === 'monthly') {
      this.next_payment_date = new Date(newExpiry);
      this.next_payment_date.setMonth(this.next_payment_date.getMonth() + 1);
    } else if (duration === 'yearly') {
      this.next_payment_date = new Date(newExpiry);
      this.next_payment_date.setFullYear(this.next_payment_date.getFullYear() + 1);
    }
    
    await this.save();
  };

  // Class methods
  Subscription.getExpiringSubscriptions = function(days = 7) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);
    
    return this.findAll({
      where: {
        status: 'active',
        expires_at: {
          [sequelize.Sequelize.Op.lte]: futureDate,
          [sequelize.Sequelize.Op.gt]: new Date()
        }
      },
      include: [{
        model: sequelize.models.User,
        as: 'user',
        attributes: ['id', 'username', 'email', 'first_name', 'last_name']
      }]
    });
  };

  Subscription.getExpiredSubscriptions = function() {
    return this.findAll({
      where: {
        status: 'active',
        expires_at: {
          [sequelize.Sequelize.Op.lt]: new Date()
        }
      }
    });
  };

  return Subscription;
};