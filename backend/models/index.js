const sequelize = require('../config/database');
const User = require('./User');
const Class = require('./Class');
const Enrollment = require('./Enrollment');
const Attendance = require('./Attendance');
const Leave = require('./Leave');
// Associations
User.hasMany(Class, { foreignKey: 'teacherId', as: 'teachingClasses' });
Class.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

User.hasMany(Enrollment, { foreignKey: 'studentId', as: 'enrollments' });
Enrollment.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

Class.hasMany(Enrollment, { foreignKey: 'classId', as: 'enrollments' });
Enrollment.belongsTo(Class, { foreignKey: 'classId', as: 'class' });

User.hasMany(Attendance, { foreignKey: 'studentId', as: 'attendanceRecords' });
Attendance.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

User.hasMany(Attendance, { foreignKey: 'teacherId', as: 'markedAttendances' });
Attendance.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

Class.hasMany(Attendance, { foreignKey: 'classId', as: 'attendances' });
Attendance.belongsTo(Class, { foreignKey: 'classId', as: 'class' });

//Leave belongs to the user who applied
Leave.belongsTo(User, { as: 'applicant', foreignKey: 'userId' });
User.hasMany(Leave,   { as: 'leaves',    foreignKey: 'userId' });
 
// ✅ NEW: Leave belongs to a Class (for lecture leaves)
Leave.belongsTo(Class, { as: 'class', foreignKey: 'classId' });
Class.hasMany(Leave,   { as: 'lectureLeaves', foreignKey: 'classId' });
// Leave belongs to the admin who reviewed it
Leave.belongsTo(User, { as: 'reviewer',  foreignKey: 'reviewedBy' });


module.exports = { sequelize, User, Class, Enrollment, Attendance,Leave};
 