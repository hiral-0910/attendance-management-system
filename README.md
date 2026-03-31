# AttendX - Attendance Management System

A production-level full-stack attendance management system with 3 roles: **Admin**, **Teacher**, and **Student**.

## Tech Stack
- **Frontend**: React.js, React Router v6, Recharts, React Hot Toast
- **Backend**: Node.js, Express.js
- **Database**: MySQL with Sequelize ORM
- **PDF**: PDFKit
- **Auth**: JWT (JSON Web Tokens) + bcryptjs

---

## Features

### 🔐 Authentication
- Admin self-registration (only one admin allowed)
- Admin adds teachers and students
- JWT-based login for all roles
- Role-based access control

### 👨‍💼 Admin
- Dashboard with stats and charts
- Add/Edit/Remove teachers and students
- Create and manage classes
- Enroll students in classes
- View attendance records
- Download PDF reports for any student or class

### 👨‍🏫 Teacher
- View assigned classes
- Mark attendance (Present / Absent / Late / Excused)
- View attendance records by class and date
- Download student PDF attendance reports

### 👨‍🎓 Student
- View enrolled classes
- View own attendance with statistics
- Attendance percentage with visual indicators

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- MySQL 8+

### 1. Database Setup
```sql
CREATE DATABASE attendance_db;
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials
npm install
npm start
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

### 4. Access the App
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### 5. First Steps
1. Go to http://localhost:3000/register
2. Register the admin account
3. Login as admin
4. Add teachers and students
5. Create classes and enroll students
6. Teachers can now mark attendance

---

## Project Structure
```
attendance-system/
├── backend/
│   ├── config/         # Database config
│   ├── controllers/    # Route handlers
│   ├── middleware/     # Auth middleware
│   ├── models/         # Sequelize models
│   ├── routes/         # API routes
│   ├── server.js       # Entry point
│   └── .env.example
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/    # Auth context
│       ├── pages/      # Admin, Teacher, Student pages
│       └── utils/      # API util
└── README.md
```

## API Endpoints
| Method | Endpoint | Role |
|--------|----------|------|
| POST | /api/auth/register-admin | Public |
| POST | /api/auth/login | Public |
| GET  | /api/auth/me | Any |
| POST | /api/users | Admin |
| GET  | /api/users | Admin/Teacher |
| PUT  | /api/users/:id | Admin |
| DELETE | /api/users/:id | Admin |
| POST | /api/classes | Admin |
| GET  | /api/classes | All |
| POST | /api/classes/:id/enroll | Admin |
| POST | /api/attendance/mark | Teacher/Admin |
| GET  | /api/attendance/class/:id | Teacher/Admin |
| GET  | /api/attendance/my | Student |
| GET  | /api/pdf/student/:id | Teacher/Admin |
| GET  | /api/pdf/class/:id | Teacher/Admin |
