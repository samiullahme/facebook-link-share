# 🔗 Facebook Link Share Platform

A comprehensive social media management platform that enables users to share links across Facebook with advanced analytics, scheduling, and performance tracking capabilities.

## 🚀 Features

### Core Functionality
- **Link Sharing**: Share links across multiple Facebook accounts and pages
- **Analytics Dashboard**: Track engagement, clicks, and performance metrics
- **Scheduled Posts**: Plan and schedule link shares for optimal timing
- **User Management**: Multi-user support with role-based access control
- **Report Generation**: Detailed analytics and performance reports

### Technical Features
- **Full-Stack Application**: React frontend with Node.js/Express backend
- **Real-time Updates**: Live analytics and notifications
- **Secure Authentication**: JWT-based user authentication
- **Database Integration**: SQLite with Sequelize ORM
- **Responsive Design**: Mobile-friendly interface
- **Error Handling**: Comprehensive error boundaries and middleware

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **Axios** - HTTP client
- **CSS3** - Styling

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite** - Database
- **Sequelize** - ORM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **Git**

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/facebook-link-share.git
cd facebook-link-share
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install
```

### 3. Environment Setup
```bash
# Copy environment files
cp .env.example .env
cp server/.env.example server/.env

# Edit the .env files with your configuration
```

### 4. Database Setup
```bash
# Navigate to server directory
cd server

# The database will be automatically created when you start the server
```

### 5. Start the Application
```bash
# From the root directory, start both client and server
npm run dev

# Or start them separately:
# Terminal 1 - Start the backend
cd server
npm start

# Terminal 2 - Start the frontend
cd client
npm start
```

### 6. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## 📁 Project Structure

```
facebook-link-share/
├── client/                 # React frontend
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── store/         # Redux store
│   │   ├── services/      # API services
│   │   └── hooks/         # Custom hooks
│   └── package.json
├── server/                # Node.js backend
│   ├── config/           # Database configuration
│   ├── models/           # Sequelize models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   └── package.json
├── .gitignore
├── package.json          # Root package.json
└── README.md
```

## 🔧 Configuration

### Environment Variables

#### Server (.env)
```env
PORT=5000
JWT_SECRET=your_jwt_secret_here
DB_PATH=./database.sqlite
NODE_ENV=development
```

#### Client
The client uses a proxy configuration to connect to the backend during development.

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Links
- `GET /api/links` - Get all links
- `POST /api/links` - Create new link
- `PUT /api/links/:id` - Update link
- `DELETE /api/links/:id` - Delete link

### Analytics
- `GET /api/analytics` - Get analytics data
- `GET /api/analytics/:linkId` - Get link-specific analytics

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

## 🚀 Deployment

### GitHub Deployment

1. **Create a new repository on GitHub**
2. **Push your code**:
   ```bash
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/facebook-link-share.git
   git push -u origin main
   ```

### Production Deployment Options

#### Option 1: Heroku
1. Install Heroku CLI
2. Create Heroku app: `heroku create your-app-name`
3. Set environment variables: `heroku config:set JWT_SECRET=your_secret`
4. Deploy: `git push heroku main`

#### Option 2: Vercel (Frontend) + Railway (Backend)
1. **Frontend**: Connect GitHub repo to Vercel
2. **Backend**: Deploy to Railway or similar service
3. Update API endpoints in frontend

#### Option 3: VPS/Cloud Server
1. Set up Node.js environment
2. Clone repository
3. Install dependencies
4. Configure reverse proxy (nginx)
5. Set up process manager (PM2)

## 🧪 Testing

```bash
# Run frontend tests
cd client
npm test

# Run backend tests (when implemented)
cd server
npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/yourusername/facebook-link-share/issues) page
2. Create a new issue if your problem isn't already reported
3. Provide detailed information about your environment and the issue

## 🔮 Roadmap

- [ ] Facebook API integration
- [ ] Advanced analytics dashboard
- [ ] Bulk link sharing
- [ ] Team collaboration features
- [ ] Mobile app development
- [ ] Integration with other social platforms

## 📞 Contact

Your Name - your.email@example.com

Project Link: [https://github.com/yourusername/facebook-link-share](https://github.com/yourusername/facebook-link-share)

---

⭐ **Star this repository if you find it helpful!**