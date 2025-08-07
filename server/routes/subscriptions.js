const express = require('express');
const { body, validationResult, param } = require('express-validator');
const { models: { Subscription, User } } = require('../config/database');
const { auth, adminAuth, requireEmailVerification } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const subscriptionValidation = [
  body('planType')
    .isIn(['free', 'basic', 'premium', 'enterprise'])
    .withMessage('Plan type must be one of: free, basic, premium, enterprise'),
  body('billingCycle')
    .optional()
    .isIn(['monthly', 'yearly'])
    .withMessage('Billing cycle must be monthly or yearly')
];

const subscriptionIdValidation = [
  param('subscriptionId')
    .isInt({ min: 1 })
    .withMessage('Subscription ID must be a positive integer')
];

// @route   GET /api/subscriptions/plans
// @desc    Get available subscription plans
// @access  Public
router.get('/plans', async (req, res) => {
  try {
    const plans = [
      {
        id: 'free',
        name: 'Free',
        description: 'Perfect for getting started',
        price: {
          monthly: 0,
          yearly: 0
        },
        features: {
          daily_links: 3,
          monthly_links: 50,
          max_target_shares: 10,
          priority_support: false,
          analytics_access: 'basic',
          custom_utm: false,
          bulk_operations: false,
          api_access: false,
          white_label: false
        },
        limits: {
          daily_links: 3,
          monthly_links: 50,
          max_target_shares: 10,
          storage_mb: 100
        },
        popular: false
      },
      {
        id: 'basic',
        name: 'Basic',
        description: 'Great for individuals and small projects',
        price: {
          monthly: 9.99,
          yearly: 99.99
        },
        features: {
          daily_links: 10,
          monthly_links: 200,
          max_target_shares: 50,
          priority_support: false,
          analytics_access: 'standard',
          custom_utm: true,
          bulk_operations: false,
          api_access: false,
          white_label: false
        },
        limits: {
          daily_links: 10,
          monthly_links: 200,
          max_target_shares: 50,
          storage_mb: 500
        },
        popular: true
      },
      {
        id: 'premium',
        name: 'Premium',
        description: 'Perfect for growing businesses',
        price: {
          monthly: 29.99,
          yearly: 299.99
        },
        features: {
          daily_links: 50,
          monthly_links: 1000,
          max_target_shares: 200,
          priority_support: true,
          analytics_access: 'advanced',
          custom_utm: true,
          bulk_operations: true,
          api_access: true,
          white_label: false
        },
        limits: {
          daily_links: 50,
          monthly_links: 1000,
          max_target_shares: 200,
          storage_mb: 2000
        },
        popular: false
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        description: 'For large organizations with custom needs',
        price: {
          monthly: 99.99,
          yearly: 999.99
        },
        features: {
          daily_links: -1, // Unlimited
          monthly_links: -1, // Unlimited
          max_target_shares: -1, // Unlimited
          priority_support: true,
          analytics_access: 'full',
          custom_utm: true,
          bulk_operations: true,
          api_access: true,
          white_label: true
        },
        limits: {
          daily_links: -1,
          monthly_links: -1,
          max_target_shares: -1,
          storage_mb: -1
        },
        popular: false
      }
    ];

    res.json({
      success: true,
      data: { plans }
    });

  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching plans'
    });
  }
});

// @route   GET /api/subscriptions/current
// @desc    Get current user's subscription
// @access  Private
router.get('/current', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const subscription = await Subscription.findOne({
      where: { user_id: userId },
      order: [['created_at', 'DESC']]
    });

    if (!subscription) {
      // Create default free subscription
      const freeSubscription = await Subscription.create({
        user_id: userId,
        plan_type: 'free',
        status: 'active'
      });

      return res.json({
        success: true,
        data: {
          subscription: {
            ...freeSubscription.toJSON(),
            isActive: freeSubscription.isActive(),
            isExpired: freeSubscription.isExpired(),
            daysUntilExpiry: freeSubscription.getDaysUntilExpiry(),
            remainingDailyLinks: freeSubscription.getRemainingDailyLinks(),
            remainingMonthlyLinks: freeSubscription.getRemainingMonthlyLinks()
          }
        }
      });
    }

    const subscriptionResponse = {
      ...subscription.toJSON(),
      isActive: subscription.isActive(),
      isExpired: subscription.isExpired(),
      daysUntilExpiry: subscription.getDaysUntilExpiry(),
      remainingDailyLinks: subscription.getRemainingDailyLinks(),
      remainingMonthlyLinks: subscription.getRemainingMonthlyLinks()
    };

    res.json({
      success: true,
      data: { subscription: subscriptionResponse }
    });

  } catch (error) {
    console.error('Get current subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching subscription'
    });
  }
});

// @route   POST /api/subscriptions/subscribe
// @desc    Create or upgrade subscription
// @access  Private
router.post('/subscribe', auth, requireEmailVerification, subscriptionValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { planType, billingCycle = 'monthly', paymentMethodId, couponCode } = req.body;
    const userId = req.user.id;

    // Get current subscription
    const currentSubscription = await Subscription.findOne({
      where: { user_id: userId },
      order: [['created_at', 'DESC']]
    });

    // Validate plan upgrade/downgrade
    if (currentSubscription && currentSubscription.plan_type === planType) {
      return res.status(400).json({
        success: false,
        message: 'You are already subscribed to this plan'
      });
    }

    // Calculate pricing
    const planPricing = {
      free: { monthly: 0, yearly: 0 },
      basic: { monthly: 9.99, yearly: 99.99 },
      premium: { monthly: 29.99, yearly: 299.99 },
      enterprise: { monthly: 99.99, yearly: 999.99 }
    };

    const price = planPricing[planType][billingCycle];
    
    // Apply coupon if provided
    let discountAmount = 0;
    if (couponCode) {
      // This would integrate with a coupon system
      // For now, we'll just simulate a 10% discount for 'WELCOME10'
      if (couponCode === 'WELCOME10') {
        discountAmount = price * 0.1;
      }
    }

    const finalPrice = price - discountAmount;

    // For non-free plans, we would integrate with a payment processor here
    // For this demo, we'll simulate successful payment
    let paymentStatus = 'completed';
    let transactionId = null;
    
    if (planType !== 'free' && finalPrice > 0) {
      // Simulate payment processing
      if (!paymentMethodId) {
        return res.status(400).json({
          success: false,
          message: 'Payment method is required for paid plans'
        });
      }
      
      // This would be replaced with actual payment processor integration
      transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      paymentStatus = 'completed';
    }

    // Calculate subscription dates
    const startDate = new Date();
    const endDate = new Date();
    
    if (planType === 'free') {
      endDate.setFullYear(endDate.getFullYear() + 10); // Far future for free plan
    } else {
      if (billingCycle === 'yearly') {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else {
        endDate.setMonth(endDate.getMonth() + 1);
      }
    }

    // Cancel current subscription if exists
    if (currentSubscription && currentSubscription.status === 'active') {
      await currentSubscription.cancel('Upgraded to new plan');
    }

    // Create new subscription
    const subscription = await Subscription.create({
      user_id: userId,
      plan_type: planType,
      status: paymentStatus === 'completed' ? 'active' : 'pending',
      billing_cycle: billingCycle,
      price: finalPrice,
      currency: 'USD',
      starts_at: startDate,
      ends_at: endDate,
      payment_method: paymentMethodId ? 'card' : null,
      transaction_id: transactionId,
      coupon_code: couponCode,
      discount_amount: discountAmount
    });

    // Set subscription limits
    await subscription.setLimitsFromPlan();

    // Track analytics
    // await Analytics.track('subscription_created', {
    //   userId,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     plan_type: planType,
    //     billing_cycle: billingCycle,
    //     price: finalPrice,
    //     discount_amount: discountAmount,
    //     coupon_code: couponCode,
    //     transaction_id: transactionId
    //   }
    // });

    const subscriptionResponse = {
      ...subscription.toJSON(),
      isActive: subscription.isActive(),
      daysUntilExpiry: subscription.getDaysUntilExpiry()
    };

    res.status(201).json({
      success: true,
      message: `Successfully subscribed to ${planType} plan`,
      data: { 
        subscription: subscriptionResponse,
        transactionId
      }
    });

  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing subscription'
    });
  }
});

// @route   PUT /api/subscriptions/cancel
// @desc    Cancel current subscription
// @access  Private
router.put('/cancel', auth, async (req, res) => {
  try {
    const { reason, feedback } = req.body;
    const userId = req.user.id;

    const subscription = await Subscription.findOne({
      where: { 
        user_id: userId,
        status: 'active'
      },
      order: [['created_at', 'DESC']]
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    if (subscription.plan_type === 'free') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel free plan'
      });
    }

    // Cancel the subscription
    await subscription.cancel(reason);

    // Track analytics
    // await Analytics.track('subscription_cancelled', {
    //   userId,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     plan_type: subscription.plan_type,
    //     billing_cycle: subscription.billing_cycle,
    //     reason,
    //     feedback,
    //     days_active: Math.ceil((new Date() - subscription.starts_at) / (1000 * 60 * 60 * 24))
    //   }
    // });

    res.json({
      success: true,
      message: 'Subscription cancelled successfully',
      data: {
        subscription: {
          id: subscription.id,
          status: subscription.status,
          cancelledAt: subscription.cancelled_at,
          endsAt: subscription.ends_at
        }
      }
    });

  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error cancelling subscription'
    });
  }
});

// @route   PUT /api/subscriptions/renew
// @desc    Renew subscription
// @access  Private
router.put('/renew', auth, requireEmailVerification, async (req, res) => {
  try {
    const { paymentMethodId } = req.body;
    const userId = req.user.id;

    const subscription = await Subscription.findOne({
      where: { user_id: userId },
      order: [['created_at', 'DESC']]
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No subscription found'
      });
    }

    if (subscription.plan_type === 'free') {
      return res.status(400).json({
        success: false,
        message: 'Free plan does not require renewal'
      });
    }

    if (subscription.status === 'active' && !subscription.isExpired()) {
      return res.status(400).json({
        success: false,
        message: 'Subscription is already active and not expired'
      });
    }

    // Process payment for renewal
    if (!paymentMethodId) {
      return res.status(400).json({
        success: false,
        message: 'Payment method is required for renewal'
      });
    }

    // Simulate payment processing
    const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Renew the subscription
    await subscription.renew({
      paymentMethodId,
      transactionId
    });

    // Track analytics
    // await Analytics.track('subscription_renewed', {
    //   userId,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     plan_type: subscription.plan_type,
    //     billing_cycle: subscription.billing_cycle,
    //     price: subscription.price,
    //     transaction_id: transactionId
    //   }
    // });

    const subscriptionResponse = {
      ...subscription.toJSON(),
      isActive: subscription.isActive(),
      daysUntilExpiry: subscription.getDaysUntilExpiry()
    };

    res.json({
      success: true,
      message: 'Subscription renewed successfully',
      data: { 
        subscription: subscriptionResponse,
        transactionId
      }
    });

  } catch (error) {
    console.error('Renew subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error renewing subscription'
    });
  }
});

// @route   GET /api/subscriptions/usage
// @desc    Get subscription usage statistics
// @access  Private
router.get('/usage', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const subscription = await Subscription.findOne({
      where: { user_id: userId },
      order: [['created_at', 'DESC']]
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No subscription found'
      });
    }

    const user = await User.findByPk(userId);
    
    // Calculate usage statistics
    const usage = {
      daily: {
        links_submitted: user.links_submitted_today,
        limit: subscription.daily_links,
        remaining: subscription.getRemainingDailyLinks(),
        percentage: subscription.daily_links > 0 
          ? (user.links_submitted_today / subscription.daily_links) * 100 
          : 0
      },
      monthly: {
        links_submitted: subscription.monthly_links_used,
        limit: subscription.monthly_links,
        remaining: subscription.getRemainingMonthlyLinks(),
        percentage: subscription.monthly_links > 0 
          ? (subscription.monthly_links_used / subscription.monthly_links) * 100 
          : 0
      },
      features: {
        analytics_access: subscription.analytics_access,
        priority_support: subscription.priority_support,
        custom_utm: subscription.custom_utm,
        bulk_operations: subscription.bulk_operations,
        api_access: subscription.api_access,
        white_label: subscription.white_label
      }
    };

    res.json({
      success: true,
      data: {
        subscription: {
          id: subscription.id,
          planType: subscription.plan_type,
          status: subscription.status,
          billingCycle: subscription.billing_cycle,
          isActive: subscription.isActive(),
          daysUntilExpiry: subscription.getDaysUntilExpiry()
        },
        usage
      }
    });

  } catch (error) {
    console.error('Get usage error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching usage statistics'
    });
  }
});

// @route   GET /api/subscriptions/history
// @desc    Get subscription history
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user.id;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const subscriptions = await Subscription.findAndCountAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    const subscriptionsWithStatus = subscriptions.rows.map(sub => ({
      ...sub.toJSON(),
      isActive: sub.isActive(),
      isExpired: sub.isExpired(),
      daysUntilExpiry: sub.getDaysUntilExpiry()
    }));

    res.json({
      success: true,
      data: {
        subscriptions: subscriptionsWithStatus,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(subscriptions.count / parseInt(limit)),
          totalItems: subscriptions.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get subscription history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching subscription history'
    });
  }
});

// Admin routes

// @route   GET /api/subscriptions/admin/all
// @desc    Get all subscriptions (admin only)
// @access  Private/Admin
router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      planType, 
      search,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    let where = {};
    let userWhere = {};

    if (status) where.status = status;
    if (planType) where.plan_type = planType;
    
    if (search) {
      userWhere[require('sequelize').Op.or] = [
        { username: { [require('sequelize').Op.like]: `%${search}%` } },
        { email: { [require('sequelize').Op.like]: `%${search}%` } }
      ];
    }

    const subscriptions = await Subscription.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'email', 'status'],
        where: Object.keys(userWhere).length > 0 ? userWhere : undefined
      }],
      order: [[sortBy, sortOrder]],
      limit: parseInt(limit),
      offset
    });

    const subscriptionsWithStatus = subscriptions.rows.map(sub => ({
      ...sub.toJSON(),
      isActive: sub.isActive(),
      isExpired: sub.isExpired(),
      daysUntilExpiry: sub.getDaysUntilExpiry()
    }));

    res.json({
      success: true,
      data: {
        subscriptions: subscriptionsWithStatus,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(subscriptions.count / parseInt(limit)),
          totalItems: subscriptions.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all subscriptions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching subscriptions'
    });
  }
});

// @route   PUT /api/subscriptions/admin/:subscriptionId
// @desc    Update subscription (admin only)
// @access  Private/Admin
router.put('/admin/:subscriptionId', adminAuth, subscriptionIdValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription ID',
        errors: errors.array()
      });
    }

    const { subscriptionId } = req.params;
    const { status, planType, endsAt, notes } = req.body;

    const subscription = await Subscription.findByPk(subscriptionId, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'email']
      }]
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (planType) updateData.plan_type = planType;
    if (endsAt) updateData.ends_at = new Date(endsAt);
    if (notes) updateData.notes = notes;

    await subscription.update(updateData);

    // Update limits if plan type changed
    if (planType) {
      await subscription.setLimitsFromPlan();
    }

    // Track admin action
    // await Analytics.track('admin_action', {
    //   userId: req.user.id,
    //   ipAddress: req.ip,
    //   userAgent: req.get('User-Agent'),
    //   eventData: {
    //     action: 'subscription_updated',
    //     subscription_id: subscriptionId,
    //     target_user_id: subscription.user_id,
    //     changes: updateData
    //   }
    // });

    res.json({
      success: true,
      message: 'Subscription updated successfully',
      data: {
        subscription: {
          ...subscription.toJSON(),
          isActive: subscription.isActive(),
          isExpired: subscription.isExpired(),
          daysUntilExpiry: subscription.getDaysUntilExpiry()
        }
      }
    });

  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating subscription'
    });
  }
});

module.exports = router;
