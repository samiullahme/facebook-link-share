const jwt = require('jsonwebtoken');
const { models: { User } } = require('../config/database');

// Main authentication middleware
const auth = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided, authorization denied'
      });
    }

    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided, authorization denied'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from database
      const user = await User.findByPk(decoded.userId, {
        attributes: {
          exclude: ['password', 'verification_token', 'reset_password_token']
        }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Token is not valid - user not found'
        });
      }

      // Check if user is active
      if (user.status !== 'active') {
        return res.status(401).json({
          success: false,
          message: `Account is ${user.status}. Please contact support.`
        });
      }

      // Add user to request object
      req.user = user;
      req.token = token;
      
      next();
    } catch (tokenError) {
      console.error('Token verification error:', tokenError.message);
      
      if (tokenError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired',
          code: 'TOKEN_EXPIRED'
        });
      }
      
      if (tokenError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Invalid token',
          code: 'INVALID_TOKEN'
        });
      }
      
      return res.status(401).json({
        success: false,
        message: 'Token verification failed'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in authentication'
    });
  }
};

// Optional authentication middleware (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, continue without user
      req.user = null;
      return next();
    }

    const token = authHeader.substring(7);
    
    if (!token) {
      req.user = null;
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.userId, {
        attributes: {
          exclude: ['password', 'verification_token', 'reset_password_token']
        }
      });

      if (user && user.status === 'active') {
        req.user = user;
        req.token = token;
      } else {
        req.user = null;
      }
    } catch (tokenError) {
      // Invalid token, continue without user
      req.user = null;
    }
    
    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    req.user = null;
    next();
  }
};

// Role-based authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Admin authorization middleware
const adminAuth = authorize('admin', 'super_admin');

// Moderator authorization middleware (includes admin)
const moderatorAuth = authorize('moderator', 'admin', 'super_admin');

// Email verification middleware
const requireEmailVerification = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (!req.user.email_verified) {
    return res.status(403).json({
      success: false,
      message: 'Email verification required',
      code: 'EMAIL_NOT_VERIFIED'
    });
  }

  next();
};

// Account status middleware
const requireActiveAccount = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (req.user.status !== 'active') {
    return res.status(403).json({
      success: false,
      message: `Account is ${req.user.status}. Please contact support.`,
      code: 'ACCOUNT_INACTIVE'
    });
  }

  next();
};

// Subscription middleware
const requireSubscription = (req, res, next) => {
  // This middleware would check if user has an active subscription
  // For now, we'll implement basic logic
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  // In a real implementation, you'd check the user's subscription status
  // For now, we'll allow all authenticated users
  next();
};

// Rate limiting by user middleware
const userRateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const userRequests = new Map();
  
  return (req, res, next) => {
    if (!req.user) {
      return next();
    }

    const userId = req.user.id;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Get user's request history
    let userHistory = userRequests.get(userId) || [];
    
    // Remove old requests outside the window
    userHistory = userHistory.filter(timestamp => timestamp > windowStart);
    
    // Check if user has exceeded the limit
    if (userHistory.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
    
    // Add current request
    userHistory.push(now);
    userRequests.set(userId, userHistory);
    
    // Clean up old entries periodically
    if (Math.random() < 0.01) { // 1% chance
      for (const [id, history] of userRequests.entries()) {
        const filteredHistory = history.filter(timestamp => timestamp > windowStart);
        if (filteredHistory.length === 0) {
          userRequests.delete(id);
        } else {
          userRequests.set(id, filteredHistory);
        }
      }
    }
    
    next();
  };
};

// Ownership middleware (for resources that belong to a user)
const requireOwnership = (resourceParam = 'id', resourceModel = null) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      const resourceId = req.params[resourceParam];
      
      if (!resourceId) {
        return res.status(400).json({
          success: false,
          message: 'Resource ID is required'
        });
      }

      // If no model specified, assume the resource belongs to the user
      if (!resourceModel) {
        req.resourceId = resourceId;
        return next();
      }

      // Check ownership in database
      const resource = await resourceModel.findByPk(resourceId);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Resource not found'
        });
      }

      if (resource.user_id !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'super_admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only access your own resources.'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error checking resource ownership'
      });
    }
  };
};

// API key authentication middleware (for external integrations)
const apiKeyAuth = async (req, res, next) => {
  try {
    const apiKey = req.header('X-API-Key');
    
    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: 'API key is required'
      });
    }

    // In production, you'd validate the API key against a database
    // For now, check against environment variable
    if (apiKey !== process.env.API_KEY) {
      return res.status(401).json({
        success: false,
        message: 'Invalid API key'
      });
    }

    // Set a flag to indicate API key authentication
    req.apiKeyAuth = true;
    next();
  } catch (error) {
    console.error('API key auth error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in API key authentication'
    });
  }
};

// Combined middleware for common authentication patterns
const authWithVerification = [auth, requireEmailVerification, requireActiveAccount];
const adminWithVerification = [auth, requireEmailVerification, requireActiveAccount, adminAuth];
const moderatorWithVerification = [auth, requireEmailVerification, requireActiveAccount, moderatorAuth];

module.exports = {
  auth,
  optionalAuth,
  authorize,
  adminAuth,
  moderatorAuth,
  requireEmailVerification,
  requireActiveAccount,
  requireSubscription,
  userRateLimit,
  requireOwnership,
  apiKeyAuth,
  authWithVerification,
  adminWithVerification,
  moderatorWithVerification
};