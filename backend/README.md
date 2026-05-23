# Backend - Ethara.ai Task Tracker

Express.js backend with PostgreSQL and Prisma ORM.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Run migrations
npx prisma migrate dev

# Start development server
npm run dev

# Open Prisma Studio
npx prisma studio
```

## 📁 Structure

```
backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── controllers/           # Request handlers
│   ├── middleware/            # Auth & validation
│   ├── routes/                # API routes
│   ├── utils/                 # Helper functions
│   └── index.js               # App entry point
├── package.json
└── .env
```

## 🔌 API Endpoints

### Auth
- `POST /api/auth/register` - Register intern
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user

### Users (ADMIN)
- `GET /api/users` - List users
- `PATCH /api/users/:id/role` - Update role
- `DELETE /api/users/:id` - Delete user

### Task Templates (ADMIN)
- `GET /api/task-templates` - List templates
- `POST /api/task-templates` - Create template
- `PUT /api/task-templates/:id` - Update template
- `DELETE /api/task-templates/:id` - Delete template

### Tasks
- `POST /api/tasks/assign` - Assign task
- `GET /api/tasks` - List tasks
- `GET /api/tasks/:id` - Get task
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/start` - Start task
- `POST /api/tasks/:id/submit` - Submit task

### Attendance
- `GET /api/attendance` - Get attendance
- `GET /api/attendance/:userId` - Get user attendance
- `PATCH /api/attendance/:id` - Update status

### Dashboard
- `GET /api/dashboard` - Get stats

## 🗄️ Database

### Models
- User
- Attendance
- TaskTemplate
- TaskAssignment
- TaskLog
- RefreshToken

### Migrations

```bash
# Create migration
npx prisma migrate dev --name migration_name

# Deploy to production
npx prisma migrate deploy

# Reset database
npx prisma migrate reset
```

## 🔐 Authentication

- JWT access token (15 min)
- Refresh token (7 days)
- httpOnly cookies
- Role-based access control

## 🛠️ Development

```bash
# Development with auto-reload
npm run dev

# Build for production
npm run build

# Start production
npm start
```

## 📝 Environment Variables

```env
DATABASE_URL=postgresql://...
JWT_SECRET=secret
REFRESH_TOKEN_SECRET=secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
PORT=5000
```

## 🧪 Testing

```bash
# Test API with curl
curl http://localhost:5000/health

# Test auth
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@ethara.ai","password":"password123"}'
```
