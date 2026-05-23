# Ethara.ai Task Tracker

A full-stack task management system with role-based access control, attendance tracking, and team management.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- PostgreSQL database (Railway)

### Installation

1. **Clone and Install**
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

2. **Configure Environment**

Create `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:RVSqVqNrNgbAcgcyFtyErjCqVpOFRxSE@kodama.proxy.rlwy.net:20894/railway?sslmode=require"
JWT_SECRET="ethara-jwt-secret-key-minimum-32-characters-long-for-security"
REFRESH_TOKEN_SECRET="ethara-refresh-token-secret-different-from-jwt-secret-32-chars"
CLIENT_URL="http://localhost:5173"
NODE_ENV="development"
PORT=5000
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

3. **Setup Database**
```bash
cd backend
npx prisma db push
npx prisma generate
node create-test-users.js
```

4. **Run Application**
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

5. **Access Application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 👥 Default Users

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ethara.ai | admin123 |
| HR | hr@ethara.ai | hr123456 |
| QL | ql@ethara.ai | ql123456 |
| Intern | intern@ethara.ai | intern123 |

## 🎯 Features

### Authentication & Authorization
- ✅ JWT-based authentication (1h access token, 7d refresh token)
- ✅ Role-based access control (Admin, HR, QL, Intern)
- ✅ Email validation (@ethara.ai domain only)
- ✅ Password reset via email
- ✅ Tab-specific sessions (multiple users can work simultaneously)

### User Management
- ✅ Admin approves HR/QL registrations
- ✅ QL approves Intern registrations
- ✅ Team-based organization
- ✅ User role management

### Attendance Tracking
- ✅ Automatic attendance on login
- ✅ Hours calculation on logout
- ✅ Attendance history and reports

### Task Management
- ✅ Task template creation (Admin)
- ✅ Task assignment to interns
- ✅ Task status tracking
- ✅ Live task timer
- ✅ Task submission with prompts

### Dashboard Analytics
- ✅ Role-specific dashboards
- ✅ Real-time statistics
- ✅ Attendance overview
- ✅ Task progress tracking

## 📁 Project Structure

```
ethara/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema
│   │   └── migrations/            # Database migrations
│   ├── src/
│   │   ├── controllers/           # Business logic
│   │   ├── middleware/            # Auth & validation
│   │   ├── routes/                # API routes
│   │   └── utils/                 # Helper functions
│   ├── .env                       # Environment variables
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/                   # Axios configuration
    │   ├── components/            # Reusable components
    │   ├── context/               # React context (Auth)
    │   ├── pages/                 # Page components
    │   └── utils/                 # Helper functions
    ├── .env                       # Environment variables
    └── package.json
```

## 🔐 Security Features

- JWT tokens with expiration
- Password hashing with bcrypt
- HTTP-only cookies for refresh tokens
- CORS protection
- Email domain validation
- Role-based route protection
- Tab-specific sessions (sessionStorage)

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Registration
- `POST /api/auth/register-hr` - Register HR
- `POST /api/auth/register-ql` - Register QL
- `POST /api/auth/register-intern` - Register Intern
- `GET /api/public/available-qls` - Get approved QLs

### Users
- `GET /api/users` - Get all users (Admin)
- `PATCH /api/users/:id/role` - Update user role (Admin)
- `DELETE /api/users/:id` - Delete user (Admin)

### Approvals
- `GET /api/approvals/pending` - Get pending approvals
- `POST /api/approvals/:id/approve` - Approve user
- `POST /api/approvals/:id/reject` - Reject user

### Tasks
- `GET /api/task-templates` - Get all task templates
- `POST /api/task-templates` - Create template (Admin)
- `PUT /api/task-templates/:id` - Update template
- `DELETE /api/task-templates/:id` - Delete template (Admin)
- `POST /api/tasks/assign` - Assign task
- `GET /api/tasks/my-tasks` - Get user's tasks
- `POST /api/tasks/:id/start` - Start task
- `POST /api/tasks/:id/submit` - Submit task

### Attendance
- `GET /api/attendance` - Get attendance records
- `GET /api/attendance/my-attendance` - Get user's attendance

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## 🛠️ Tech Stack

### Backend
- Node.js + Express
- PostgreSQL (Railway)
- Prisma ORM
- JWT Authentication
- Bcrypt
- Express Validator

### Frontend
- React 18
- Vite
- React Router v6
- Axios
- Tailwind CSS
- Context API

## 📝 Database Schema

### User
- id, name, email, password, role, status
- teamName, qlId, approvedBy, approvedAt
- last_login_at, last_logout_at

### Attendance
- id, userId, date, status
- loginTime, logoutTime, totalHours

### TaskTemplate
- id, name, description, projectId, priority

### TaskAssignment
- id, taskTemplateId, assignedTo, assignedBy, status

### TaskLog
- id, taskAssignmentId, userId
- startTime, endTime, durationMinutes, promptText

## 🔧 Development

### Database Commands
```bash
# Push schema changes
npx prisma db push

# Generate Prisma client
npx prisma generate

# Open Prisma Studio
npx prisma studio

# Create test users
node create-test-users.js

# Check database
node check-database.js
```

### Useful Scripts
```bash
# Backend
npm start          # Start server
npm run dev        # Start with nodemon

# Frontend
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
```

## 🚀 Deployment

### Backend (Railway)
1. Push code to GitHub
2. Connect Railway to repository
3. Add environment variables
4. Deploy

### Frontend (Vercel/Netlify)
1. Push code to GitHub
2. Connect to hosting platform
3. Add environment variables
4. Deploy

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Test connection
npx prisma db push

# If Railway database is down, check:
# 1. Railway dashboard - wake up database
# 2. Verify DATABASE_URL in .env
# 3. Check Railway status page
```

### Session Issues
- Sessions are tab-specific (sessionStorage)
- Each tab can have different user logged in
- Closing tab clears session
- Refresh keeps session in same tab

### Common Issues
1. **Port already in use**: Change PORT in backend/.env
2. **CORS errors**: Verify CLIENT_URL in backend/.env
3. **Token expired**: Tokens auto-refresh, check network tab
4. **Database errors**: Verify DATABASE_URL and connection

## 📚 Additional Documentation

- API Testing: Use Postman/Thunder Client
- Email Setup: Configure SMTP in backend/.env for password reset
- Multi-Project: Feature ready, UI implementation pending

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License - feel free to use for your projects

## 👨‍💻 Support

For issues or questions:
- Check troubleshooting section
- Review API documentation
- Check database connection
- Verify environment variables

---

**Built with ❤️ for Ethara.ai**
