# System Architecture - Ethara.ai Task Tracker

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                         │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Login   │  │  Admin   │  │    HR    │  │  Intern  │   │
│  │   Page   │  │  Panel   │  │Dashboard │  │Dashboard │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
│       │             │              │             │          │
│       └─────────────┴──────────────┴─────────────┘          │
│                          │                                   │
│                    React Router                              │
│                          │                                   │
│                   Auth Context                               │
│                          │                                   │
│                    Axios Client                              │
└──────────────────────────┼──────────────────────────────────┘
                           │ HTTPS
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                      API LAYER (Express)                     │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              Middleware Stack                       │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐        │    │
│  │  │   CORS   │→ │   Auth   │→ │   Role   │        │    │
│  │  └──────────┘  └──────────┘  └──────────┘        │    │
│  └────────────────────────────────────────────────────┘    │
│                          │                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │                  Route Handlers                     │    │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐   │    │
│  │  │ Auth │ │Users │ │Tasks │ │Attend│ │Dashbd│   │    │
│  │  └───┬──┘ └───┬──┘ └───┬──┘ └───┬──┘ └───┬──┘   │    │
│  └──────┼────────┼────────┼────────┼────────┼───────┘    │
│         │        │        │        │        │              │
│  ┌──────▼────────▼────────▼────────▼────────▼───────┐    │
│  │              Controllers Layer                     │    │
│  │  (Business Logic & Validation)                     │    │
│  └────────────────────┬───────────────────────────────┘    │
│                       │                                     │
│  ┌────────────────────▼───────────────────────────────┐    │
│  │              Prisma ORM                             │    │
│  │  (Query Builder & Type Safety)                     │    │
│  └────────────────────┬───────────────────────────────┘    │
└───────────────────────┼─────────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                   DATABASE LAYER                             │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              PostgreSQL Database                      │  │
│  │                                                       │  │
│  │  ┌──────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │  │
│  │  │ User │ │Attendance│ │  Task    │ │  Task    │  │  │
│  │  │      │ │          │ │Template  │ │Assignment│  │  │
│  │  └───┬──┘ └────┬─────┘ └────┬─────┘ └────┬─────┘  │  │
│  │      │         │            │            │         │  │
│  │      └─────────┴────────────┴────────────┘         │  │
│  │                  Relationships                      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Request Flow

### Authentication Flow

```
┌──────────┐                                    ┌──────────┐
│  Client  │                                    │  Server  │
└────┬─────┘                                    └────┬─────┘
     │                                                │
     │  1. POST /api/auth/login                      │
     │  { email, password }                          │
     ├──────────────────────────────────────────────>│
     │                                                │
     │                                    2. Validate credentials
     │                                    3. Generate JWT tokens
     │                                    4. Mark attendance PRESENT
     │                                    5. Set httpOnly cookie
     │                                                │
     │  6. Response                                   │
     │  { accessToken, user }                        │
     │<──────────────────────────────────────────────┤
     │                                                │
     │  7. Store token in memory                     │
     │  8. Store refresh in cookie                   │
     │                                                │
     │  9. Subsequent requests                        │
     │  Authorization: Bearer <token>                │
     ├──────────────────────────────────────────────>│
     │                                                │
     │                                   10. Verify JWT
     │                                   11. Check role
     │                                   12. Process request
     │                                                │
     │  13. Response                                  │
     │<──────────────────────────────────────────────┤
     │                                                │
```

### Task Completion Flow

```
┌────────┐                                      ┌────────┐
│ Intern │                                      │ Server │
└───┬────┘                                      └───┬────┘
    │                                                │
    │  1. POST /api/tasks/:id/start                 │
    ├──────────────────────────────────────────────>│
    │                                                │
    │                                    2. Validate task
    │                                    3. Check no other IN_PROGRESS
    │                                    4. Create TaskLog (startTime)
    │                                    5. Update status → IN_PROGRESS
    │                                                │
    │  6. Response { task, log }                    │
    │<──────────────────────────────────────────────┤
    │                                                │
    │  7. Display timer (client-side)               │
    │     Updates every second                      │
    │                                                │
    │  ... Work on task ...                         │
    │                                                │
    │  8. POST /api/tasks/:id/submit                │
    │  { promptText: "work description" }           │
    ├──────────────────────────────────────────────>│
    │                                                │
    │                                    9. Validate promptText
    │                                    10. Calculate duration
    │                                    11. Update TaskLog
    │                                    12. Update status → SUBMITTED
    │                                                │
    │  13. Response { task }                        │
    │<──────────────────────────────────────────────┤
    │                                                │
```

## 🗄️ Database Schema Relationships

```
┌─────────────────────────────────────────────────────────────┐
│                         User                                 │
│  ┌────────────────────────────────────────────────────┐    │
│  │ id, name, email, password, role                    │    │
│  │ last_login_at, last_logout_at                      │    │
│  └───┬────────────────────────────────────────────────┘    │
│      │                                                       │
│      │ 1:N                                                   │
│      ├──────────────┬──────────────┬──────────────┐        │
│      │              │              │              │         │
│  ┌───▼────┐    ┌───▼────┐    ┌───▼────┐    ┌───▼────┐   │
│  │Attend  │    │  Task  │    │  Task  │    │Refresh │   │
│  │ance    │    │Assign  │    │  Log   │    │ Token  │   │
│  └────────┘    └───┬────┘    └────────┘    └────────┘   │
│                    │                                       │
│                    │ N:1                                   │
│                    │                                       │
│  ┌─────────────────▼──────────────────┐                  │
│  │        TaskTemplate                 │                  │
│  │  ┌──────────────────────────────┐  │                  │
│  │  │ id, name, description        │  │                  │
│  │  └──────────────────────────────┘  │                  │
│  └─────────────────────────────────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

## 🔐 Authentication Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    JWT Token Strategy                        │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              Access Token (15 min)                  │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │ Payload: { userId, role }                    │  │    │
│  │  │ Storage: Memory (React state)                │  │    │
│  │  │ Usage: Authorization header                  │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │             Refresh Token (7 days)                  │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │ Payload: { userId }                          │  │    │
│  │  │ Storage: httpOnly cookie                     │  │    │
│  │  │ Usage: Token refresh endpoint                │  │    │
│  │  │ Database: Stored for validation              │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              Token Refresh Flow                     │    │
│  │                                                     │    │
│  │  1. Access token expires (401)                     │    │
│  │  2. Axios interceptor catches error                │    │
│  │  3. POST /api/auth/refresh (with cookie)           │    │
│  │  4. Server validates refresh token                 │    │
│  │  5. Generate new access + refresh tokens           │    │
│  │  6. Delete old refresh token                       │    │
│  │  7. Save new refresh token                         │    │
│  │  8. Return new access token                        │    │
│  │  9. Retry original request                         │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## 🎯 Role-Based Access Control

```
┌─────────────────────────────────────────────────────────────┐
│                    Permission Matrix                         │
│                                                              │
│  ┌──────────┬────────┬────────┬────────┬────────┐         │
│  │ Resource │ ADMIN  │   HR   │   QL   │ INTERN │         │
│  ├──────────┼────────┼────────┼────────┼────────┤         │
│  │ Users    │  CRUD  │  Read  │  Read  │  Own   │         │
│  │ Tasks    │  CRUD  │  CRUD  │  CRUD  │  Own   │         │
│  │ Template │  CRUD  │  Read  │  Read  │  Read  │         │
│  │ Attend   │  CRUD  │  CRUD  │  CRUD  │  Own   │         │
│  │ Dashboard│  All   │  All   │  All   │  Own   │         │
│  └──────────┴────────┴────────┴────────┴────────┘         │
│                                                              │
│  Middleware Chain:                                          │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐              │
│  │   CORS   │ → │   Auth   │ → │   Role   │ → Handler    │
│  └──────────┘   └──────────┘   └──────────┘              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Attendance Tracking                       │
│                                                              │
│  Login Event                                                 │
│  ┌────────┐                                                 │
│  │ User   │                                                 │
│  │ Logs   │                                                 │
│  │ In     │                                                 │
│  └───┬────┘                                                 │
│      │                                                       │
│      ├─> 1. Update User.last_login_at                      │
│      │                                                       │
│      └─> 2. Upsert Attendance                              │
│           ├─> date = today (UTC midnight)                  │
│           ├─> status = PRESENT                             │
│           └─> loginTime = now()                            │
│                                                              │
│  Logout Event                                               │
│  ┌────────┐                                                 │
│  │ User   │                                                 │
│  │ Logs   │                                                 │
│  │ Out    │                                                 │
│  └───┬────┘                                                 │
│      │                                                       │
│      ├─> 1. Update User.last_logout_at                     │
│      │                                                       │
│      └─> 2. Update Attendance                              │
│           ├─> logoutTime = now()                           │
│           └─> totalHours = (logout - login) / 3600         │
│                                                              │
│  Daily Cron (Midnight)                                      │
│  ┌────────┐                                                 │
│  │ Cron   │                                                 │
│  │ Job    │                                                 │
│  └───┬────┘                                                 │
│      │                                                       │
│      └─> For each user without attendance record:          │
│           └─> Create Attendance (status = ABSENT)          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 State Management

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend State Flow                       │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              AuthContext (Global)                   │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │ State:                                       │  │    │
│  │  │  - user: { id, name, email, role }          │  │    │
│  │  │  - loading: boolean                         │  │    │
│  │  │                                              │  │    │
│  │  │ Methods:                                     │  │    │
│  │  │  - login(email, password)                   │  │    │
│  │  │  - register(name, email, password)          │  │    │
│  │  │  - logout()                                  │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────┘    │
│                          │                                   │
│                          │ Provides                          │
│                          │                                   │
│  ┌───────────────────────▼──────────────────────────────┐  │
│  │              Component Local State                    │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐    │  │
│  │  │   Tasks    │  │ Attendance │  │   Timer    │    │  │
│  │  │   State    │  │   State    │  │   State    │    │  │
│  │  └────────────┘  └────────────┘  └────────────┘    │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Production Setup                          │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │                   Vercel CDN                        │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │ React App (Static Files)                    │  │    │
│  │  │  - index.html                                │  │    │
│  │  │  - bundle.js                                 │  │    │
│  │  │  - styles.css                                │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │  Features:                                          │    │
│  │  - Auto SSL                                         │    │
│  │  - Global CDN                                       │    │
│  │  - Auto deployments                                │    │
│  └────────────────────────────────────────────────────┘    │
│                          │                                   │
│                          │ HTTPS API Calls                   │
│                          │                                   │
│  ┌────────────────────────▼───────────────────────────┐    │
│  │              Railway App Server                     │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │ Node.js + Express                            │  │    │
│  │  │  - API endpoints                             │  │    │
│  │  │  - JWT validation                            │  │    │
│  │  │  - Business logic                            │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │  Features:                                          │    │
│  │  - Auto scaling                                     │    │
│  │  - Health checks                                    │    │
│  │  - Environment variables                            │    │
│  └────────────────────────────────────────────────────┘    │
│                          │                                   │
│                          │ Internal Network                  │
│                          │                                   │
│  ┌────────────────────────▼───────────────────────────┐    │
│  │           Railway PostgreSQL                        │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │ Database                                     │  │    │
│  │  │  - Tables                                    │  │    │
│  │  │  - Indexes                                   │  │    │
│  │  │  - Relationships                             │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │  Features:                                          │    │
│  │  - Automated backups                                │    │
│  │  - Connection pooling                               │    │
│  │  - Monitoring                                       │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 Component Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Component Tree                      │
│                                                              │
│                      App.jsx                                 │
│                         │                                    │
│              ┌──────────┴──────────┐                        │
│              │                     │                         │
│         AuthProvider          Router                         │
│              │                     │                         │
│              │          ┌──────────┴──────────┐             │
│              │          │                     │             │
│              │     PublicRoute         ProtectedRoute        │
│              │          │                     │             │
│              │    ┌─────┴─────┐         ┌────┴────┐        │
│              │    │           │         │         │         │
│              │  Login    Register    Admin      HR          │
│              │                        Panel   Dashboard      │
│              │                          │         │         │
│              │                    ┌─────┴─────────┴─────┐  │
│              │                    │                     │   │
│              └────────────────> Navbar              Intern  │
│                                   │                Dashboard│
│                            ┌──────┴──────┐                  │
│                            │             │                  │
│                       RoleBadge      TaskCard               │
│                                          │                  │
│                                    ┌─────┴─────┐            │
│                                    │           │            │
│                                 Timer   AttendanceTable     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 📈 Performance Considerations

```
┌─────────────────────────────────────────────────────────────┐
│                    Optimization Strategy                     │
│                                                              │
│  Frontend:                                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │ - Code splitting (React.lazy)                      │    │
│  │ - Route-based chunking                             │    │
│  │ - TailwindCSS purging                              │    │
│  │ - Asset optimization (Vite)                        │    │
│  │ - CDN delivery (Vercel)                            │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  Backend:                                                    │
│  ┌────────────────────────────────────────────────────┐    │
│  │ - Database indexing                                │    │
│  │ - Prisma query optimization                        │    │
│  │ - JWT token caching                                │    │
│  │ - Connection pooling                               │    │
│  │ - Efficient queries (select specific fields)      │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  Database:                                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │ - Unique constraints (email, userId+date)          │    │
│  │ - Foreign key indexes                              │    │
│  │ - Efficient data types                             │    │
│  │ - Normalized schema                                │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

**This architecture supports scalability, security, and maintainability!** 🏗️
