# Facebook Link Share Platform - Backend API

A robust Node.js/Express backend API for a Facebook link sharing platform that enables users to share Facebook post links, track engagement, manage subscriptions, and earn credits through verified shares.

## 🚀 Features

### Core Functionality
- **User Management**: Registration, authentication, profile management
- **Link Sharing**: Submit and share Facebook post links
- **Share Tracking**: UTM-based verification and analytics
- **Subscription System**: Free and premium tiers with usage limits
- **Credit System**: Earn credits for verified shares
- **Analytics Dashboard**: Comprehensive tracking and reporting
- **Content Moderation**: Report system and admin controls

### Technical Features
- **RESTful API**: Clean, documented endpoints
- **JWT Authentication**: Secure token-based auth with refresh tokens
- **Rate Limiting**: Protection against abuse
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Structured error responses
- **Database ORM**: Sequelize with MySQL
- **Email Integration**: Verification and notifications
- **File Uploads**: Profile pictures and evidence uploads
- **Security**: Helmet, CORS, input sanitization

## 📋 Prerequisites

- Node.js (v16.0.0 or higher)
- npm (v8.0.0 or higher)
- MySQL (v8.0 or higher)
- Git

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd facebook-link-share/server
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
```bash
# Copy the example environment file
cp .env.example .env

# Edit the .env file with your configuration
nano .env
```

### 4. Database Setup
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE facebook_link_share;
EXIT;

# Run database migrations (if using migrations)
npm run db:migrate

# Seed initial data (optional)
npm run db:seed
```

### 5. Start the Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## 🔧 Configuration

### Required Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=facebook_link_share
DB_USER=your_username
DB_PASSWORD=your_password

# JWT Secrets
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

# Email Configuration
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Optional Configuration

See `.env.example` for all available configuration options including:
- Payment processing (Stripe)
- Social media integration
- Analytics tracking
- Content moderation settings
- Performance optimizations

## 📚 API Documentation

### Base URL
```
Development: http://localhost:5000/api
Production: https://yourdomain.com/api
```

### Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Main Endpoints

#### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/logout` - User logout
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password

#### Users
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update user profile
- `GET /users/stats` - Get user statistics
- `GET /users/leaderboard` - Public leaderboard

#### Links
- `POST /links` - Create new link
- `GET /links` - Get links (available, own, shared)
- `GET /links/:id` - Get specific link
- `PUT /links/:id` - Update link
- `DELETE /links/:id` - Delete link
- `POST /links/:id/share` - Share a link

#### Shares
- `GET /shares` - Get user shares
- `GET /shares/:id` - Get specific share
- `POST /shares/track-click` - Track UTM click
- `PUT /shares/:id/verify` - Verify share (admin)
- `PUT /shares/:id/reject` - Reject share (admin)

#### Subscriptions
- `GET /subscriptions/plans` - Get available plans
- `GET /subscriptions/current` - Get current subscription
- `POST /subscriptions/create` - Create/upgrade subscription
- `PUT /subscriptions/cancel` - Cancel subscription

#### Analytics
- `GET /analytics/dashboard` - Dashboard metrics
- `GET /analytics/user/:userId` - User-specific analytics
- `GET /analytics/conversion-funnel` - Conversion analysis
- `GET /analytics/utm` - UTM tracking data

#### Reports
- `POST /reports` - Create content report
- `GET /reports` - Get reports
- `PUT /reports/:id/resolve` - Resolve report (admin)
- `GET /reports/stats/overview` - Report statistics

### Response Format

All API responses follow this structure:
```json
{
  "success": true|false,
  "message": "Description of the result",
  "data": {
    // Response data
  },
  "errors": [
    // Validation errors (if any)
  ]
}
```

## 🗄️ Database Schema

### Core Tables
- **users** - User accounts and profiles
- **subscriptions** - User subscription plans
- **links** - Facebook post links
- **shares** - Individual sharing activities
- **analytics** - Event tracking and metrics
- **reports** - Content moderation reports

### Key Relationships
- Users have one subscription
- Users can create multiple links
- Users can share multiple links (but not their own)
- Shares belong to both users and links
- Reports can reference users, links, or shares

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

## 📊 Monitoring & Health Checks

### Health Check Endpoint
```bash
GET /health
```

Returns server status, database connectivity, and system information.

### Logging

The application uses Winston for structured logging:
- Console output in development
- File rotation in production
- Error tracking and monitoring

## 🔒 Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin request protection
- **Rate Limiting**: Request throttling
- **Input Validation**: Express-validator
- **SQL Injection Protection**: Sequelize ORM
- **XSS Protection**: Input sanitization
- **JWT Security**: Secure token handling
- **Password Hashing**: bcryptjs

## 🚀 Deployment

### Production Checklist

1. **Environment Variables**
   - Set `NODE_ENV=production`
   - Configure production database
   - Set secure JWT secrets
   - Configure email service

2. **Database**
   - Run migrations
   - Set up backups
   - Configure connection pooling

3. **Security**
   - Enable HTTPS
   - Configure firewall
   - Set up monitoring
   - Review CORS settings

4. **Performance**
   - Enable compression
   - Configure caching
   - Set up CDN (if needed)
   - Monitor resource usage

### Docker Deployment (Optional)

```dockerfile
# Dockerfile example
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 📈 Performance Optimization

- **Database Indexing**: Optimized queries
- **Connection Pooling**: Efficient DB connections
- **Compression**: Gzip response compression
- **Caching**: Redis integration (optional)
- **Rate Limiting**: Prevent abuse
- **Pagination**: Large dataset handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Code Style

- ESLint configuration included
- Prettier for code formatting
- Follow existing patterns
- Add JSDoc comments for functions

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

- **Documentation**: Check this README and code comments
- **Issues**: Create GitHub issues for bugs
- **Features**: Submit feature requests via GitHub
- **Security**: Report security issues privately

## 🔄 Version History

- **v1.0.0** - Initial release
  - Core API functionality
  - User management
  - Link sharing system
  - Basic analytics
  - Subscription management

---

**Note**: This is a development version. Ensure proper security measures and testing before deploying to production.