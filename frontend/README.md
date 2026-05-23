# Frontend - Ethara.ai Task Tracker

React + Vite frontend with TailwindCSS.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with backend URL

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── axios.js           # API client
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── TaskCard.jsx
│   │   ├── Timer.jsx
│   │   ├── AttendanceTable.jsx
│   │   └── RoleBadge.jsx
│   ├── context/
│   │   └── AuthContext.jsx    # Auth state
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── AdminPanel.jsx
│   │   ├── HRDashboard.jsx
│   │   ├── QLDashboard.jsx
│   │   └── InternDashboard.jsx
│   ├── utils/
│   │   └── formatIST.js       # Time formatting
│   ├── App.jsx                # Routes
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── package.json
└── .env
```

## 🎨 Components

### Navbar
- User info display
- Role badge
- Login time
- Logout button

### TaskCard
- Task details
- Status badge
- Start/Submit buttons
- Timer integration

### Timer
- Live task timer
- HH:MM:SS format
- Auto-updates every second

### AttendanceTable
- Attendance records
- Date/time formatting
- Status badges

### RoleBadge
- Color-coded role display
- ADMIN, HR, QL, INTERN

## 🔐 Authentication

- JWT in memory
- Refresh token in httpOnly cookie
- Auto token refresh
- Protected routes
- Role-based navigation

## 🎯 Pages

### Login
- Email validation (@ethara.ai)
- Password validation
- Auto-redirect by role

### Register
- Intern self-registration
- Email domain check
- Password requirements

### Admin Panel
- User management
- Task template CRUD
- Task assignment
- Role changes

### HR/QL Dashboard
- Attendance overview
- Task management
- Intern summaries
- Edit/delete tasks

### Intern Dashboard
- My tasks
- Task timer
- Attendance history
- Task submission

## 🛠️ Development

```bash
# Development server (port 5173)
npm run dev

# Build for production
npm run build

# Preview build
npm run preview
```

## 📝 Environment Variables

```env
VITE_API_URL=http://localhost:5000
```

## 🎨 Styling

- TailwindCSS utility classes
- Custom color palette
- Responsive design
- Mobile-friendly

## 🔄 State Management

- React Context for auth
- Local state for UI
- Axios interceptors for API

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: sm, md, lg
- Flexible grid layouts
- Touch-friendly buttons
