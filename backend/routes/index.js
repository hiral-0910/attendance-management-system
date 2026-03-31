// const express = require('express');
// const router = express.Router();
// const authCtrl = require('../controllers/authController');
// const userCtrl = require('../controllers/userController');
// const classCtrl = require('../controllers/classController');
// const attendanceCtrl = require('../controllers/attendanceController');
// const pdfCtrl = require('../controllers/pdfController');
// const leaveCtrl = require('../controllers/leaveController');
// const profileCtrl = require('../controllers/profileController'); // ✅ NEW
// const upload = require('../middleware/Multerconfig');             // ✅ NEW 
// const { protect, authorize } = require('../middleware/auth');

// // Auth
// router.post('/auth/register-admin', authCtrl.registerAdmin);
// router.post('/auth/login', authCtrl.login);
// router.get('/auth/me', protect, authCtrl.getMe);
// router.get('/auth/check-admin', authCtrl.checkAdminExists);

// // Users (admin only for mutations)
// router.post('/users', protect, authorize('admin'), userCtrl.addUser);
// router.get('/users', protect, authorize('admin', 'teacher'), userCtrl.getUsers);
// router.get('/users/stats', protect, authorize('admin'), userCtrl.getDashboardStats);
// router.get('/users/:id', protect, userCtrl.getUserById);
// router.put('/users/:id', protect, authorize('admin'), userCtrl.updateUser);
// router.delete('/users/:id', protect, authorize('admin'), userCtrl.deleteUser);

// // Classes
// router.post('/classes', protect, authorize('admin'), classCtrl.createClass);
// router.get('/classes', protect, classCtrl.getClasses);
// router.get('/classes/my', protect, authorize('student'), classCtrl.getStudentClasses);
// router.get('/classes/:id', protect, classCtrl.getClassById);
// router.get('/classes/:classId/eligible-students', protect, authorize('admin'), classCtrl.getEligibleStudents);
// router.put('/classes/:id', protect, authorize('admin'), classCtrl.updateClass);
// router.delete('/classes/:id', protect, authorize('admin'), classCtrl.deleteClass);
// router.post('/classes/:classId/enroll', protect, authorize('admin'), classCtrl.enrollStudent);

// // Attendance
// router.post('/attendance/mark', protect, authorize('teacher', 'admin'), attendanceCtrl.markAttendance);
// router.get('/attendance/class/:classId', protect, attendanceCtrl.getAttendanceByClass);
// router.get('/attendance/student/:studentId', protect, attendanceCtrl.getStudentAttendance);
// router.get('/attendance/my', protect, authorize('student'), (req, res, next) => {
//   req.params.studentId = req.user.id;
//   next();
// }, attendanceCtrl.getStudentAttendance);
// router.get('/attendance/summary', protect, authorize('admin', 'teacher'), attendanceCtrl.getAttendanceSummary);

// // PDF
// router.get('/pdf/student/:studentId', protect, authorize('teacher', 'admin'), pdfCtrl.generateStudentReport);
// router.get('/pdf/class/:classId', protect, authorize('teacher', 'admin'), pdfCtrl.generateClassReport);

// // Student / Teacher — apply, view own, cancel
// router.post('/leaves',          protect, authorize('student', 'teacher'), leaveCtrl.applyLeave);
// router.get('/leaves/my',        protect, authorize('student', 'teacher'), leaveCtrl.getMyLeaves);
// router.delete('/leaves/:id',    protect, authorize('student', 'teacher'), leaveCtrl.deleteLeave);

// // Admin — view all, approve, reject
// router.get('/leaves',           protect, authorize('admin'),              leaveCtrl.getAllLeaves);
// router.put('/leaves/:id/approve', protect, authorize('admin'),            leaveCtrl.approveLeave);
// router.put('/leaves/:id/reject',  protect, authorize('admin'),            leaveCtrl.rejectLeave);
 
// // ✅ NEW: Profile
// router.get('/profile/me', protect, profileCtrl.getProfile);
// router.post('/profile/avatar', protect, upload.single('avatar'), profileCtrl.uploadAvatar);

// module.exports = router;



const express = require('express');
const router = express.Router();
const authCtrl       = require('../controllers/authController');
const userCtrl       = require('../controllers/userController');
const classCtrl      = require('../controllers/classController');
const attendanceCtrl = require('../controllers/attendanceController');
const pdfCtrl        = require('../controllers/pdfController');
const leaveCtrl      = require('../controllers/leaveController');
const profileCtrl    = require('../controllers/profileController');
const upload         = require('../middleware/Multerconfig');
const { protect, authorize } = require('../middleware/auth');

// Auth
router.post('/auth/register-admin', authCtrl.registerAdmin);
router.post('/auth/login',          authCtrl.login);
router.get('/auth/me',              protect, authCtrl.getMe);
router.get('/auth/check-admin',     authCtrl.checkAdminExists);

// Users
router.post('/users',        protect, authorize('admin'),            userCtrl.addUser);
router.get('/users',         protect, authorize('admin', 'teacher'), userCtrl.getUsers);
router.get('/users/stats',   protect, authorize('admin'),            userCtrl.getDashboardStats);
router.get('/users/:id',     protect,                                userCtrl.getUserById);
router.put('/users/:id',     protect, authorize('admin'),            userCtrl.updateUser);
router.delete('/users/:id',  protect, authorize('admin'),            userCtrl.deleteUser);

// Classes
router.post('/classes',                              protect, authorize('admin'),  classCtrl.createClass);
router.get('/classes',                               protect,                      classCtrl.getClasses);
router.get('/classes/my',                            protect, authorize('student'), classCtrl.getStudentClasses);
router.get('/classes/:id',                           protect,                      classCtrl.getClassById);
router.get('/classes/:classId/eligible-students',    protect, authorize('admin'),  classCtrl.getEligibleStudents);
router.put('/classes/:id',                           protect, authorize('admin'),  classCtrl.updateClass);
router.delete('/classes/:id',                        protect, authorize('admin'),  classCtrl.deleteClass);
router.post('/classes/:classId/enroll',              protect, authorize('admin'),  classCtrl.enrollStudent);

// Attendance
router.post('/attendance/mark',                  protect, authorize('teacher', 'admin'), attendanceCtrl.markAttendance);
router.get('/attendance/class/:classId',         protect,                                attendanceCtrl.getAttendanceByClass);
router.get('/attendance/student/:studentId',     protect,                                attendanceCtrl.getStudentAttendance);
router.get('/attendance/my',                     protect, authorize('student'), (req, res, next) => {
  req.params.studentId = req.user.id; next();
}, attendanceCtrl.getStudentAttendance);
router.get('/attendance/summary',                protect, authorize('admin', 'teacher'), attendanceCtrl.getAttendanceSummary);

// PDF
router.get('/pdf/student/:studentId', protect, authorize('teacher', 'admin'), pdfCtrl.generateStudentReport);
router.get('/pdf/class/:classId',     protect, authorize('teacher', 'admin'), pdfCtrl.generateClassReport);

// ─── Day Leaves (student/teacher apply, admin approves) ───────────────────────
router.post('/leaves',              protect, authorize('student', 'teacher'), leaveCtrl.applyLeave);
router.get('/leaves/my',            protect, authorize('student', 'teacher'), leaveCtrl.getMyLeaves);
router.delete('/leaves/:id',        protect, authorize('student', 'teacher'), leaveCtrl.deleteLeave);
router.get('/leaves',               protect, authorize('admin'),              leaveCtrl.getAllLeaves);
router.put('/leaves/:id/approve',   protect, authorize('admin'),              leaveCtrl.approveLeave);
router.put('/leaves/:id/reject',    protect, authorize('admin'),              leaveCtrl.rejectLeave);

// ─── ✅ NEW: Lecture Leaves (student applies, teacher approves) ────────────────
router.post('/leaves/lecture',                    protect, authorize('student'),  leaveCtrl.applyLectureLeave);
router.get('/leaves/lecture',                     protect, authorize('teacher'),  leaveCtrl.getLectureLeaves);
router.put('/leaves/:id/approve-lecture',         protect, authorize('teacher'),  leaveCtrl.approveLectureLeave);
router.put('/leaves/:id/reject-lecture',          protect, authorize('teacher'),  leaveCtrl.rejectLectureLeave);

// Profile
router.get('/profile/me',     protect, profileCtrl.getProfile);
router.post('/profile/avatar', protect, upload.single('avatar'), profileCtrl.uploadAvatar);

module.exports = router;