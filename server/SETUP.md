# Facebook Link Share Server Setup

## Quick Start (No Database Setup Required)

This server is configured to use SQLite by default, which requires no additional database setup. Just install dependencies and run!

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Environment Configuration
```bash
# Copy the example environment file
cp .env.example .env

# The default SQLite configuration will work out of the box
# No need to modify database settings for local development
```

### 3. Start the Server
```bash
# Development mode with auto-reload
npm run dev

# Or production mode
npm start
```

The server will:
- Create a local SQLite database file (`database.sqlite`)
- Automatically set up all required tables
- Start listening on `http://localhost:5000`

## Database Options

### Option 1: SQLite (Default - Recommended for Development)
✅ **Already configured** - No setup required!
- Local file-based database
- Perfect for development and testing
- No external dependencies

### Option 2: Supabase (Cloud PostgreSQL)
If you want to use your Supabase database:

1. Update your `.env` file:
```env
# Comment out SQLite
# DB_PATH=./database.sqlite

# Uncomment and configure Supabase
SUPABASE_DB_HOST=your_project_ref.supabase.co
SUPABASE_DB_PORT=5432
SUPABASE_DB_NAME=postgres
SUPABASE_DB_USER=postgres
SUPABASE_DB_PASSWORD=your_supabase_password
```

2. Update `config/database.js`:
   - Comment out the SQLite configuration
   - Uncomment the Supabase PostgreSQL configuration

3. Install PostgreSQL dependencies:
```bash
npm install pg pg-hstore
```

### Option 3: MySQL (Production)
For production MySQL setup:

1. Install MySQL dependencies:
```bash
npm install mysql2
```

2. Update your `.env` file with MySQL credentials
3. Modify `config/database.js` to use MySQL configuration

## Features

- 🚀 **Zero-config development** with SQLite
- 🔄 **Easy migration** to PostgreSQL or MySQL
- 🔐 **JWT Authentication** ready
- 📊 **Analytics tracking** built-in
- 🛡️ **Security middleware** configured
- 📧 **Email notifications** support
- 🔍 **API validation** and error handling

## API Endpoints

Once running, the API will be available at:
- Base URL: `http://localhost:5000/api`
- Health check: `http://localhost:5000/api/health`
- Authentication: `http://localhost:5000/api/auth/*`
- Links: `http://localhost:5000/api/links/*`
- Shares: `http://localhost:5000/api/shares/*`
- Analytics: `http://localhost:5000/api/analytics/*`

## Troubleshooting

### Database Issues
- **SQLite**: If you get permission errors, ensure the server directory is writable
- **Supabase**: Check your connection string and ensure the database is accessible
- **MySQL**: Verify MySQL service is running and credentials are correct

### Port Conflicts
If port 5000 is in use, change it in your `.env` file:
```env
PORT=3001
```

### Dependencies
If you encounter dependency issues:
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. Start the server: `npm run dev`
2. Test the API endpoints
3. Connect your frontend client
4. Configure email settings for notifications
5. Set up analytics tracking

The server is now ready for development! 🎉