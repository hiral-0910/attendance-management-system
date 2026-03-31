// import React from 'react';
// import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import { Toaster } from 'react-hot-toast';
// import { AuthProvider, useAuth } from './context/AuthContext';
// import ProtectedRoute from './components/ProtectedRoute';

// import Login from './pages/Login';
// import Register from './pages/Register';

// // Admin pages
// import AdminDashboard from './pages/admin/Dashboard';
// import UsersPage from './pages/admin/Users';
// import ClassesPage from './pages/admin/Classes';
// import AdminAttendance from './pages/admin/Attendance';
// import AdminReports from './pages/admin/Reports';
// import AdminLeaves from './pages/admin/AdminLeaves';         // ✅ NEW

// // Teacher pages
// import TeacherDashboard from './pages/teacher/Dashboard';
// import TeacherClasses from './pages/teacher/Classes';
// import MarkAttendance from './pages/teacher/MarkAttendance';
// import TeacherReports from './pages/teacher/Reports';
// import TeacherLeaves from './pages/teacher/LeavesPage';      // ✅ NEW
// // Student pages
// import StudentDashboard from './pages/student/Dashboard';
// import StudentClasses from './pages/student/Classes';
// import StudentAttendance from './pages/student/Attendance';
// import StudentLeaves from './pages/student/LeavesPage';      // ✅ NEW
// const DefaultRedirect = () => {
//   const { user } = useAuth();
//   if (!user) return <Navigate to="/login" replace />;
//   if (user.role === 'admin') return <Navigate to="/admin" replace />;
//   if (user.role === 'teacher') return <Navigate to="/teacher" replace />;
//   return <Navigate to="/student" replace />;
// };

// function App() {
//   return (
//     <AuthProvider>
//       <Router>
//         <Toaster position="top-right" toastOptions={{
//           style: { background: '#1a1a2e', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.08)' },
//           success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
//           error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
//         }} />
//         <Routes>
//           <Route path="/" element={<DefaultRedirect />} />
//           <Route path="/login" element={<Login />} />
//           <Route path="/register" element={<Register />} />

//           {/* Admin Routes */}
//           <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
//           <Route path="/admin/teachers" element={<ProtectedRoute allowedRoles={['admin']}><UsersPage role="teacher" /></ProtectedRoute>} />
//           <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><UsersPage role="student" /></ProtectedRoute>} />
//           <Route path="/admin/classes" element={<ProtectedRoute allowedRoles={['admin']}><ClassesPage /></ProtectedRoute>} />
//           <Route path="/admin/attendance" element={<ProtectedRoute allowedRoles={['admin']}><AdminAttendance /></ProtectedRoute>} />
//           <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminReports /></ProtectedRoute>} />
//           <Route path="/admin/leaves" element={<ProtectedRoute allowedRoles={['admin']}><AdminLeaves /></ProtectedRoute>} />

//           {/* Teacher Routes */}
//           <Route path="/teacher" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
//           <Route path="/teacher/classes" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherClasses /></ProtectedRoute>} />
//           <Route path="/teacher/attendance" element={<ProtectedRoute allowedRoles={['teacher']}><MarkAttendance /></ProtectedRoute>} />
//           <Route path="/teacher/reports" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherReports /></ProtectedRoute>} />
//            <Route path="/teacher/leaves" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherLeaves /></ProtectedRoute>} />

//           {/* Student Routes */}
//           <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
//           <Route path="/student/classes" element={<ProtectedRoute allowedRoles={['student']}><StudentClasses /></ProtectedRoute>} />
//           <Route path="/student/attendance" element={<ProtectedRoute allowedRoles={['student']}><StudentAttendance /></ProtectedRoute>} />
//             <Route path="/student/leaves" element={<ProtectedRoute allowedRoles={['student']}><StudentLeaves /></ProtectedRoute>} />
//           <Route path="*" element={<DefaultRedirect />} />
//         </Routes>
//       </Router>
//     </AuthProvider>
//   );
// }

// export default App;





import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import UsersPage      from './pages/admin/Users';
import ClassesPage    from './pages/admin/Classes';
import AdminAttendance from './pages/admin/Attendance';
import AdminReports   from './pages/admin/Reports';
import AdminLeaves    from './pages/admin/AdminLeaves';

// Teacher pages
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherClasses   from './pages/teacher/Classes';
import MarkAttendance   from './pages/teacher/MarkAttendance';
import TeacherReports   from './pages/teacher/Reports';
import TeacherLeaves    from './pages/teacher/LeavesPage'; // ✅ TeacherLeavesPage

// Student pages
import StudentDashboard  from './pages/student/Dashboard';
import StudentClasses    from './pages/student/Classes';
import StudentAttendance from './pages/student/Attendance';
import StudentLeaves     from './pages/student/LeavesPage'; // ✅ StudentLeavesPage

const DefaultRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin')   return <Navigate to="/admin"   replace />;
  if (user.role === 'teacher') return <Navigate to="/teacher" replace />;
  return <Navigate to="/student" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1a1a2e', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.08)' },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }} />
        <Routes>
          <Route path="/"        element={<DefaultRedirect />} />
          <Route path="/login"   element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route path="/admin"            element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/teachers"   element={<ProtectedRoute allowedRoles={['admin']}><UsersPage role="teacher" /></ProtectedRoute>} />
          <Route path="/admin/students"   element={<ProtectedRoute allowedRoles={['admin']}><UsersPage role="student" /></ProtectedRoute>} />
          <Route path="/admin/classes"    element={<ProtectedRoute allowedRoles={['admin']}><ClassesPage /></ProtectedRoute>} />
          <Route path="/admin/attendance" element={<ProtectedRoute allowedRoles={['admin']}><AdminAttendance /></ProtectedRoute>} />
          <Route path="/admin/reports"    element={<ProtectedRoute allowedRoles={['admin']}><AdminReports /></ProtectedRoute>} />
          <Route path="/admin/leaves"     element={<ProtectedRoute allowedRoles={['admin']}><AdminLeaves /></ProtectedRoute>} />

          {/* Teacher Routes */}
          <Route path="/teacher"            element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/teacher/classes"    element={<ProtectedRoute allowedRoles={['teacher']}><TeacherClasses /></ProtectedRoute>} />
          <Route path="/teacher/attendance" element={<ProtectedRoute allowedRoles={['teacher']}><MarkAttendance /></ProtectedRoute>} />
          <Route path="/teacher/reports"    element={<ProtectedRoute allowedRoles={['teacher']}><TeacherReports /></ProtectedRoute>} />
          {/* ✅ Teacher sees lecture leave requests (NOT their own leaves) */}
          <Route path="/teacher/leaves"     element={<ProtectedRoute allowedRoles={['teacher']}><TeacherLeaves /></ProtectedRoute>} />

          {/* Student Routes */}
          <Route path="/student"            element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/classes"    element={<ProtectedRoute allowedRoles={['student']}><StudentClasses /></ProtectedRoute>} />
          <Route path="/student/attendance" element={<ProtectedRoute allowedRoles={['student']}><StudentAttendance /></ProtectedRoute>} />
          {/* ✅ Student sees both day + lecture leaves */}
          <Route path="/student/leaves"     element={<ProtectedRoute allowedRoles={['student']}><StudentLeaves /></ProtectedRoute>} />

          <Route path="*" element={<DefaultRedirect />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;