const { Sequelize } = require('sequelize');
require('dotenv').config();

// Database configuration
// Use SQLite for local development (no setup required)
// Can be switched to MySQL/PostgreSQL for production
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || './database.sqlite',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  }
});

// Alternative: Supabase PostgreSQL configuration (uncomment to use)
// const sequelize = new Sequelize(
//   process.env.SUPABASE_DB_NAME,
//   process.env.SUPABASE_DB_USER,
//   process.env.SUPABASE_DB_PASSWORD,
//   {
//     host: process.env.SUPABASE_DB_HOST,
//     port: process.env.SUPABASE_DB_PORT || 5432,
//     dialect: 'postgres',
//     dialectOptions: {
//       ssl: {
//         require: true,
//         rejectUnauthorized: false
//       }
//     },
//     logging: process.env.NODE_ENV === 'development' ? console.log : false,
//     pool: {
//       max: 10,
//       min: 0,
//       acquire: 30000,
//       idle: 10000
//     },
//     define: {
//       timestamps: true,
//       underscored: true,
//       freezeTableName: true
//     }
//   }
// );

// Import models
const User = require('../models/User')(sequelize);
const Subscription = require('../models/Subscription')(sequelize);
const Link = require('../models/Link')(sequelize);
const Share = require('../models/Share')(sequelize);
// const Analytics = require('../models/Analytics')(sequelize); // TODO: Fix Analytics model later
const Report = require('../models/Report')(sequelize);

// Define associations
const setupAssociations = () => {
  // User associations
  User.hasOne(Subscription, {
    foreignKey: 'user_id',
    as: 'subscription'
  });
  
  User.hasMany(Link, {
    foreignKey: 'user_id',
    as: 'links'
  });
  
  User.hasMany(Share, {
    foreignKey: 'sharer_user_id',
    as: 'shares'
  });
  
  User.hasMany(Report, {
    foreignKey: 'reporter_user_id',
    as: 'reports'
  });

  // Subscription associations
  Subscription.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
  });

  // Link associations
  Link.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'owner'
  });
  
  Link.hasMany(Share, {
    foreignKey: 'link_id',
    as: 'shares'
  });
  
  // TODO: Fix Analytics model later
  // Link.hasOne(Analytics, {
  //   foreignKey: 'link_id',
  //   as: 'analytics'
  // });
  
  Link.hasMany(Report, {
    foreignKey: 'link_id',
    as: 'reports'
  });

  // Share associations
  Share.belongsTo(User, {
    foreignKey: 'sharer_user_id',
    as: 'sharer'
  });
  
  Share.belongsTo(Link, {
    foreignKey: 'link_id',
    as: 'link'
  });

  // TODO: Fix Analytics model later
  // Analytics associations
  // Analytics.belongsTo(Link, {
  //   foreignKey: 'link_id',
  //   as: 'link'
  // });

  // Report associations
  Report.belongsTo(User, {
    foreignKey: 'reporter_user_id',
    as: 'reporter'
  });
  
  Report.belongsTo(Link, {
    foreignKey: 'link_id',
    as: 'link'
  });
  
  Report.belongsTo(Share, {
    foreignKey: 'share_id',
    as: 'share'
  });
};

// Setup associations
setupAssociations();

// Database connection test
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection has been established successfully.');
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    return false;
  }
};

// Initialize database
const initializeDatabase = async () => {
  try {
    // Test connection first
    const isConnected = await testConnection();
    if (!isConnected) {
      throw new Error('Database connection failed');
    }

    // Sync models in development
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log('✅ Database models synchronized successfully.');
    }

    return true;
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
};

// Export everything
module.exports = {
  sequelize,
  models: {
    User,
    Subscription,
    Link,
    Share,
    // Analytics, // TODO: Fix Analytics model later
    Report
  },
  testConnection,
  initializeDatabase
};