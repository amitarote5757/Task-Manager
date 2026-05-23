# Testing Checklist - Ethara.ai Task Tracker

Complete testing checklist to verify all features are working correctly.

## ✅ Pre-Testing Setup

- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] PostgreSQL database connected
- [ ] Environment variables configured
- [ ] Database migrations completed
- [ ] Prisma Studio accessible (optional)

## 🔐 Authentication Tests

### Registration
- [ ] Can register with @ethara.ai email
- [ ] Cannot register with non-@ethara.ai email
- [ ] Password must be 8+ characters
- [ ] Password must contain at least one number
- [ ] Duplicate email shows error
- [ ] User created with INTERN role by default
- [ ] Success message displayed

### Login
- [ ] Can login with valid credentials
- [ ] Cannot login with wrong password
- [ ] Cannot login with non-existent email
- [ ] Access token received
- [ ] Refresh token set in cookie
- [ ] User info displayed in navbar
- [ ] Login time shown in navbar
- [ ] Attendance marked PRESENT on login
- [ ] Redirected to appropriate dashboard by role

### Logout
- [ ] Logout button visible when logged in
- [ ] Logout calculates total hours
- [ ] Logout time saved to database
- [ ] Redirected to login page
- [ ] Cannot access protected routes after logout
- [ ] Tokens cleared

### Token Refresh
- [ ] Access token auto-refreshes on expiry
- [ ] Can continue using app after token refresh
- [ ] Refresh token rotated on refresh
- [ ] Old refresh token invalidated

## 👥 User Management (ADMIN Only)

### View Users
- [ ] Can see all users list
- [ ] User table shows name, email, role
- [ ] Last login time displayed
- [ ] Today's attendance status shown

### Change Role
- [ ] Can change user role via dropdown
- [ ] Role updated in database
- [ ] Success message shown
- [ ] User list refreshes

### Delete User
- [ ] Can delete user
- [ ] Confirmation dialog appears
- [ ] User removed from database
- [ ] Cannot delete own account
- [ ] User list refreshes

### Access Control
- [ ] INTERN cannot access user management
- [ ] HR cannot access user management
- [ ] QL cannot access user management
- [ ] Only ADMIN can access

## 📋 Task Template Management (ADMIN Only)

### Create Template
- [ ] Can create new task template
- [ ] Name is required
- [ ] Description is optional
- [ ] Template appears in list
- [ ] Template available in assignment dropdown
- [ ] Duplicate name shows error

### Edit Template
- [ ] Can edit existing template
- [ ] Name updates correctly
- [ ] Description updates correctly
- [ ] Changes reflected in list

### Delete Template
- [ ] Can delete template
- [ ] Confirmation dialog appears
- [ ] Template removed from list
- [ ] Cannot delete if tasks assigned (optional check)

### Access Control
- [ ] INTERN cannot manage templates
- [ ] HR cannot manage templates
- [ ] QL cannot manage templates
- [ ] Only ADMIN can manage

## ✅ Task Assignment (ADMIN)

### Assign Task
- [ ] Can select task template from dropdown
- [ ] Can select intern from dropdown
- [ ] Only INTERNs shown in dropdown
- [ ] Task assigned successfully
- [ ] Task appears in intern's dashboard
- [ ] Task appears in all tasks list
- [ ] Success message shown

### View All Tasks
- [ ] ADMIN sees all tasks
- [ ] HR sees all tasks
- [ ] QL sees all tasks
- [ ] INTERN sees only own tasks
- [ ] Task details displayed correctly
- [ ] Intern name shown for each task

## 🎯 Task Execution (INTERN)

### Start Task
- [ ] Can start PENDING task
- [ ] Cannot start IN_PROGRESS task
- [ ] Cannot start SUBMITTED task
- [ ] Cannot start DONE task
- [ ] Only one task IN_PROGRESS at a time
- [ ] Timer starts immediately
- [ ] Timer displays HH:MM:SS format
- [ ] Timer updates every second
- [ ] Start time saved to database
- [ ] Task status changes to IN_PROGRESS

### Submit Task
- [ ] Text area appears when task IN_PROGRESS
- [ ] Cannot submit with less than 10 characters
- [ ] Can submit with 10+ characters
- [ ] Timer stops on submit
- [ ] Duration calculated correctly
- [ ] Prompt text saved to database
- [ ] Task status changes to SUBMITTED
- [ ] Submitted time saved
- [ ] Success message shown

### Task Visibility
- [ ] Can see assigned tasks
- [ ] Can see task name and description
- [ ] Can see task ID
- [ ] Can see task status
- [ ] Can see task logs after submission
- [ ] Can see duration after submission

## 📅 Attendance Tracking

### Auto Attendance
- [ ] Login marks attendance PRESENT
- [ ] Login time saved correctly
- [ ] Logout time saved correctly
- [ ] Total hours calculated on logout
- [ ] Hours displayed in format: X.XX
- [ ] One record per user per day
- [ ] Date normalized to UTC midnight

### View Attendance (INTERN)
- [ ] Can see own attendance history
- [ ] Cannot see other users' attendance
- [ ] Date displayed correctly
- [ ] Login/logout times in IST
- [ ] Status badge colored correctly
- [ ] Total hours displayed

### View Attendance (ADMIN/HR/QL)
- [ ] Can see all users' attendance
- [ ] Can filter by date range
- [ ] Can filter by user
- [ ] All fields displayed correctly
- [ ] Can view specific user's full history

### Manual Override (ADMIN/HR)
- [ ] Can change status to LEAVE
- [ ] Can change status to ABSENT
- [ ] Can change status to PRESENT
- [ ] Changes saved to database
- [ ] Success message shown

### Cron Job
- [ ] Cron job runs at midnight (check logs)
- [ ] Users without login marked ABSENT
- [ ] Existing records not affected

## 📊 Dashboard Statistics

### INTERN Dashboard
- [ ] Attendance streak displayed
- [ ] Pending tasks count correct
- [ ] In-progress tasks count correct
- [ ] Submitted tasks count correct
- [ ] Done tasks count correct
- [ ] Total task hours calculated correctly
- [ ] Today's attendance card shown
- [ ] My tasks list displayed
- [ ] Attendance history table shown

### ADMIN/HR/QL Dashboard
- [ ] Total interns count correct
- [ ] Present today count correct
- [ ] Absent today count correct
- [ ] Total tasks count correct
- [ ] Task status breakdown correct
- [ ] Intern summaries displayed
- [ ] Per-intern stats accurate
- [ ] Can switch between tabs
- [ ] All data loads correctly

## 🎨 UI/UX Tests

### Navigation
- [ ] Navbar displays user info
- [ ] Role badge shows correct role
- [ ] Login time displayed
- [ ] Logout button works
- [ ] Logo/title displayed

### Responsive Design
- [ ] Works on desktop (1920x1080)
- [ ] Works on laptop (1366x768)
- [ ] Works on tablet (768x1024)
- [ ] Works on mobile (375x667)
- [ ] Tables scroll horizontally on small screens
- [ ] Buttons are touch-friendly

### Visual Feedback
- [ ] Loading states shown
- [ ] Success messages displayed
- [ ] Error messages displayed
- [ ] Buttons disabled during operations
- [ ] Forms validate before submission

### Colors & Badges
- [ ] ADMIN badge is purple
- [ ] HR badge is blue
- [ ] QL badge is green
- [ ] INTERN badge is yellow
- [ ] PRESENT status is green
- [ ] ABSENT status is red
- [ ] LEAVE status is yellow
- [ ] Task statuses colored correctly

## 🔒 Security Tests

### Email Validation
- [ ] Frontend validates @ethara.ai
- [ ] Backend validates @ethara.ai
- [ ] Error message clear and helpful
- [ ] Case-insensitive validation

### Password Security
- [ ] Passwords hashed in database
- [ ] Cannot see password in network tab
- [ ] Password requirements enforced
- [ ] Strong password accepted

### Authorization
- [ ] Cannot access admin routes as INTERN
- [ ] Cannot access HR routes as INTERN
- [ ] Cannot view other users' data as INTERN
- [ ] Cannot edit other users' tasks as INTERN
- [ ] 403 error for unauthorized access

### Token Security
- [ ] Access token not in localStorage
- [ ] Refresh token in httpOnly cookie
- [ ] Cannot access cookie via JavaScript
- [ ] Tokens expire correctly
- [ ] Invalid token returns 401

### CORS
- [ ] API accepts requests from frontend
- [ ] API rejects requests from other origins
- [ ] Credentials included in requests

## 🐛 Error Handling

### Network Errors
- [ ] Graceful handling of network failure
- [ ] Error message displayed to user
- [ ] Can retry after network restored

### Validation Errors
- [ ] Form validation errors shown
- [ ] API validation errors displayed
- [ ] Multiple errors shown together

### 404 Errors
- [ ] Invalid routes redirect to login
- [ ] Non-existent resources show 404

### 500 Errors
- [ ] Server errors handled gracefully
- [ ] Error message shown to user
- [ ] App doesn't crash

## 📱 Browser Compatibility

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

## ⚡ Performance Tests

### Load Times
- [ ] Initial page load < 3 seconds
- [ ] API responses < 1 second
- [ ] Dashboard loads < 2 seconds
- [ ] No unnecessary re-renders

### Data Handling
- [ ] Large task lists load smoothly
- [ ] Attendance history paginated/scrollable
- [ ] No memory leaks
- [ ] Timer doesn't cause lag

## 🔄 Integration Tests

### Complete User Journey (INTERN)
1. [ ] Register new account
2. [ ] Login successfully
3. [ ] See assigned tasks
4. [ ] Start a task
5. [ ] Timer runs correctly
6. [ ] Submit task with description
7. [ ] View dashboard stats
8. [ ] Check attendance history
9. [ ] Logout successfully
10. [ ] Hours calculated correctly

### Complete Admin Journey
1. [ ] Login as ADMIN
2. [ ] View all users
3. [ ] Create task template
4. [ ] Assign task to intern
5. [ ] View all tasks
6. [ ] Check attendance records
7. [ ] View dashboard stats
8. [ ] Change user role
9. [ ] Delete task template
10. [ ] Logout successfully

### Complete HR Journey
1. [ ] Login as HR
2. [ ] View attendance overview
3. [ ] Filter by date range
4. [ ] Override attendance status
5. [ ] View all tasks
6. [ ] Edit task status
7. [ ] Delete a task
8. [ ] View intern summaries
9. [ ] Check dashboard stats
10. [ ] Logout successfully

## 📊 Data Integrity Tests

### Database Consistency
- [ ] No duplicate attendance records per day
- [ ] User emails are unique
- [ ] Task template names are unique
- [ ] Foreign keys maintained
- [ ] Cascade deletes work correctly

### Time Calculations
- [ ] Login time accurate
- [ ] Logout time accurate
- [ ] Total hours = logout - login
- [ ] Task duration = submit - start
- [ ] Times displayed in IST
- [ ] Times stored in UTC

### Status Transitions
- [ ] Task: PENDING → IN_PROGRESS → SUBMITTED → DONE
- [ ] Attendance: ABSENT → PRESENT (on login)
- [ ] Cannot skip status steps
- [ ] Status changes logged

## 🚀 Deployment Tests (Production)

### Backend (Railway)
- [ ] Backend deployed successfully
- [ ] Database connected
- [ ] Migrations ran successfully
- [ ] Environment variables set
- [ ] Health endpoint accessible
- [ ] API endpoints working
- [ ] CORS configured correctly
- [ ] Cron job running

### Frontend (Vercel)
- [ ] Frontend deployed successfully
- [ ] Environment variables set
- [ ] Build completed without errors
- [ ] Static files served correctly
- [ ] API calls reach backend
- [ ] SSL certificate active
- [ ] Custom domain configured (optional)

### End-to-End (Production)
- [ ] Can register from production URL
- [ ] Can login from production URL
- [ ] All features work in production
- [ ] No console errors
- [ ] Performance acceptable
- [ ] Mobile experience good

## 📝 Documentation Tests

- [ ] README.md is clear and complete
- [ ] SETUP_GUIDE.md works step-by-step
- [ ] DEPLOYMENT.md instructions accurate
- [ ] API_TESTING.md examples work
- [ ] All links in docs are valid
- [ ] Code examples are correct
- [ ] Screenshots/diagrams helpful (if added)

## ✅ Final Verification

### Functionality
- [ ] All 23 API endpoints working
- [ ] All 6 frontend pages accessible
- [ ] All 4 roles functioning correctly
- [ ] All CRUD operations working
- [ ] All validations enforcing rules

### Security
- [ ] Authentication secure
- [ ] Authorization enforced
- [ ] Passwords hashed
- [ ] Tokens secure
- [ ] CORS configured
- [ ] Input validated

### Performance
- [ ] No slow queries
- [ ] No memory leaks
- [ ] Efficient rendering
- [ ] Fast load times
- [ ] Smooth interactions

### User Experience
- [ ] Intuitive navigation
- [ ] Clear error messages
- [ ] Helpful feedback
- [ ] Responsive design
- [ ] Accessible UI

## 🎉 Sign-Off

### Development Team
- [ ] All features implemented
- [ ] All tests passing
- [ ] Code reviewed
- [ ] Documentation complete

### QA Team
- [ ] All test cases executed
- [ ] No critical bugs
- [ ] Performance acceptable
- [ ] Security verified

### Product Owner
- [ ] Requirements met
- [ ] User stories complete
- [ ] Acceptance criteria satisfied
- [ ] Ready for production

---

## 📊 Test Results Summary

**Date:** _______________

**Tester:** _______________

**Environment:** _______________

**Total Tests:** 200+

**Passed:** _____

**Failed:** _____

**Blocked:** _____

**Pass Rate:** _____%

**Status:** ⬜ PASS / ⬜ FAIL

**Notes:**
_________________________________
_________________________________
_________________________________

---

**Use this checklist to ensure complete testing coverage!** ✅
