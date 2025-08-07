const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        len: [3, 50],
        isAlphanumeric: true
      }
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        len: [6, 255]
      }
    },
    first_name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        len: [1, 50]
      }
    },
    last_name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        len: [1, 50]
      }
    },
    profile_picture: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null
    },
    facebook_profile_url: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        isUrl: true
      }
    },
    role: {
      type: DataTypes.ENUM('user', 'admin', 'moderator'),
      defaultValue: 'user',
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('active', 'suspended', 'banned', 'pending'),
      defaultValue: 'active',
      allowNull: false
    },
    email_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    email_verification_token: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    password_reset_token: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    password_reset_expires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    last_login: {
      type: DataTypes.DATE,
      allowNull: true
    },
    login_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    reputation_score: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 100.00,
      allowNull: false,
      validate: {
        min: 0,
        max: 999.99
      }
    },
    total_links_submitted: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    total_shares_completed: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    total_shares_received: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    credits_earned: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    credits_spent: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    daily_links_used_today: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    daily_links_reset_date: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW,
      allowNull: false
    },
    timezone: {
      type: DataTypes.STRING(50),
      defaultValue: 'UTC',
      allowNull: false
    },
    language: {
      type: DataTypes.STRING(10),
      defaultValue: 'en',
      allowNull: false
    },
    notification_preferences: {
      type: DataTypes.JSON,
      defaultValue: {
        email_notifications: true,
        share_notifications: true,
        weekly_reports: true,
        marketing_emails: false
      },
      allowNull: false
    },
    privacy_settings: {
      type: DataTypes.JSON,
      defaultValue: {
        profile_visibility: 'public',
        show_statistics: true,
        show_facebook_profile: false
      },
      allowNull: false
    },
    last_activity: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false
    },
    ip_address: {
      type: DataTypes.STRING(45),
      allowNull: true
    },
    user_agent: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['username']
      },
      {
        unique: true,
        fields: ['email']
      },
      {
        fields: ['status']
      },
      {
        fields: ['role']
      },
      {
        fields: ['reputation_score']
      },
      {
        fields: ['last_activity']
      }
    ],
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          const salt = await bcrypt.genSalt(12);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(12);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
      beforeSave: (user) => {
        // Reset daily links if date has changed
        const today = new Date().toISOString().split('T')[0];
        if (user.daily_links_reset_date !== today) {
          user.daily_links_used_today = 0;
          user.daily_links_reset_date = today;
        }
      }
    }
  });

  // Instance methods
  User.prototype.validatePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
  };

  User.prototype.getFullName = function() {
    return `${this.first_name} ${this.last_name}`;
  };

  User.prototype.canSubmitLink = function() {
    // Check if user can submit more links today based on subscription
    const today = new Date().toISOString().split('T')[0];
    
    // Reset daily count if date changed
    if (this.daily_links_reset_date !== today) {
      this.daily_links_used_today = 0;
      this.daily_links_reset_date = today;
    }

    // Get daily limit based on subscription (will be checked with subscription model)
    return this.daily_links_used_today < this.getDailyLinkLimit();
  };

  User.prototype.getDailyLinkLimit = function() {
    // Default free tier limit
    return parseInt(process.env.FREE_TIER_DAILY_LINKS) || 3;
  };

  User.prototype.incrementDailyLinks = async function() {
    this.daily_links_used_today += 1;
    this.total_links_submitted += 1;
    await this.save();
  };

  User.prototype.incrementSharesCompleted = async function() {
    this.total_shares_completed += 1;
    this.credits_earned += 1;
    await this.save();
  };

  User.prototype.incrementSharesReceived = async function() {
    this.total_shares_received += 1;
    await this.save();
  };

  User.prototype.updateReputationScore = async function(change) {
    const newScore = Math.max(0, Math.min(999.99, this.reputation_score + change));
    this.reputation_score = newScore;
    await this.save();
  };

  User.prototype.updateLastActivity = async function() {
    this.last_activity = new Date();
    await this.save();
  };

  User.prototype.toSafeJSON = function() {
    const user = this.toJSON();
    delete user.password;
    delete user.email_verification_token;
    delete user.password_reset_token;
    delete user.password_reset_expires;
    delete user.ip_address;
    delete user.user_agent;
    return user;
  };

  // Class methods
  User.findByEmailOrUsername = function(identifier) {
    return this.findOne({
      where: {
        [sequelize.Sequelize.Op.or]: [
          { email: identifier },
          { username: identifier }
        ]
      }
    });
  };

  User.getTopUsers = function(limit = 10) {
    return this.findAll({
      where: {
        status: 'active'
      },
      order: [
        ['reputation_score', 'DESC'],
        ['total_shares_completed', 'DESC']
      ],
      limit,
      attributes: {
        exclude: ['password', 'email_verification_token', 'password_reset_token', 'password_reset_expires']
      }
    });
  };

  return User;
};