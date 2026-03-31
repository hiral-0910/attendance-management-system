
// const { Attendance, User, Class, Enrollment } = require('../models');
// const { Op } = require('sequelize');
// const { sendAbsentEmail } = require('../utils/emailService'); // ✅ NEW

// exports.markAttendance = async (req, res) => {
//   try {
//     const { classId, date, attendanceData } = req.body;
//     // attendanceData: [{ studentId, status, remarks }]

//     // ✅ Fetch class info once (needed for email)
//     const cls = await Class.findByPk(classId, {
//       include: [{ model: User, as: 'teacher', attributes: ['id', 'name'] }]
//     });

//     const results = [];

//     for (const record of attendanceData) {
//       const [att, created] = await Attendance.findOrCreate({
//         where: { studentId: record.studentId, classId, date },
//         defaults: {
//           teacherId: req.user.id,
//           status: record.status,
//           remarks: record.remarks || ''
//         }
//       });

//       if (!created) {
//         await att.update({
//           status: record.status,
//           remarks: record.remarks || '',
//           teacherId: req.user.id
//         });
//       }

//       results.push(att);

//       // ✅ Send absent email immediately when student is marked absent
//       if (record.status === 'absent') {
//         // Fetch student email
//         const student = await User.findByPk(record.studentId, {
//           attributes: ['id', 'name', 'email']
//         });

//         if (student && student.email) {
//           // Fire and forget — don't await so it doesn't slow down the response
//           sendAbsentEmail({
//             studentName: student.name,
//             studentEmail: student.email,
//             className:  cls?.name    || 'N/A',
//             subject:    cls?.subject || 'N/A',
//             date,
//             teacher:    cls?.teacher?.name || req.user.name || 'Teacher',
//           }).catch(err => console.error('Email error:', err.message));
//         }
//       }
//     }

//     res.json({ success: true, message: 'Attendance marked', results });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// exports.getAttendanceByClass = async (req, res) => {
//   try {
//     const { classId } = req.params;
//     const { date, startDate, endDate } = req.query;
//     const where = { classId };
//     if (date) where.date = date;
//     if (startDate && endDate) where.date = { [Op.between]: [startDate, endDate] };

//     const records = await Attendance.findAll({
//       where,
//       include: [
//         { model: User, as: 'student', attributes: ['id', 'name', 'email', 'studentId'] },
//         { model: User, as: 'teacher', attributes: ['id', 'name'] },
//         { model: Class, as: 'class', attributes: ['id', 'name', 'subject'] },
//       ],
//       order: [['date', 'DESC'], ['createdAt', 'DESC']],
//     });
//     res.json({ success: true, records });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// exports.getStudentAttendance = async (req, res) => {
//   try {
//     const studentId = req.params.studentId || req.user.id;
//     const { classId, startDate, endDate } = req.query;
//     const where = { studentId };
//     if (classId) where.classId = classId;
//     if (startDate && endDate) where.date = { [Op.between]: [startDate, endDate] };

//     const records = await Attendance.findAll({
//       where,
//       include: [
//         { model: Class, as: 'class', attributes: ['id', 'name', 'subject'] },
//         { model: User, as: 'teacher', attributes: ['id', 'name'] },
//       ],
//       order: [['date', 'DESC']],
//     });

//     const stats = {
//       total:   records.length,
//       present: records.filter(r => r.status === 'present').length,
//       absent:  records.filter(r => r.status === 'absent').length,
//       late:    records.filter(r => r.status === 'late').length,
//       excused: records.filter(r => r.status === 'excused').length,
//     };
//     stats.percentage = stats.total > 0
//       ? ((stats.present + stats.late) / stats.total * 100).toFixed(2)
//       : 0;

//     res.json({ success: true, records, stats });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// exports.getAttendanceSummary = async (req, res) => {
//   try {
//     const { classId, startDate, endDate } = req.query;
//     const where = {};
//     if (classId) where.classId = classId;
//     if (startDate && endDate) where.date = { [Op.between]: [startDate, endDate] };

//     const records = await Attendance.findAll({
//       where,
//       include: [
//         { model: User, as: 'student', attributes: ['id', 'name', 'email', 'studentId', 'department'] },
//         { model: Class, as: 'class', attributes: ['id', 'name', 'subject'] },
//       ],
//     });

//     const studentMap = {};
//     records.forEach(r => {
//       const sid = r.studentId;
//       if (!studentMap[sid]) {
//         studentMap[sid] = {
//           student: r.student,
//           total: 0, present: 0, absent: 0, late: 0, excused: 0
//         };
//       }
//       studentMap[sid].total++;
//       studentMap[sid][r.status]++;
//     });

//     const summary = Object.values(studentMap).map(s => ({
//       ...s,
//       percentage: s.total > 0
//         ? (((s.present + s.late) / s.total) * 100).toFixed(2)
//         : 0
//     }));

//     res.json({ success: true, summary });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };



const { Attendance, User, Class, Enrollment } = require('../models');
const { Op } = require('sequelize');
const { sendAbsentEmail } = require('../utils/emailService');

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Check if attendance is locked for a class
// Locked = more than 2 days have passed since classDate + startTime
// ─────────────────────────────────────────────────────────────────────────────
const isAttendanceLocked = (cls) => {
  if (!cls.classDate || !cls.startTime) return false;

  const classStart = new Date(`${cls.classDate}T${cls.startTime}`);
  const now = new Date();
  const diffMs = now - classStart;
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  return diffDays > 2; // locked after 2 days
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Check if attendance can be marked yet (class must have started)
// ─────────────────────────────────────────────────────────────────────────────
const hasClassStarted = (cls) => {
  if (!cls.classDate || !cls.startTime) return true; // old classes without date — allow

  const classStart = new Date(`${cls.classDate}T${cls.startTime}`);
  const now = new Date();
  return now >= classStart;
};

// ─────────────────────────────────────────────────────────────────────────────
// MARK ATTENDANCE
// POST /api/attendance/mark
// ─────────────────────────────────────────────────────────────────────────────
exports.markAttendance = async (req, res) => {
  try {
    const { classId, date, attendanceData } = req.body;

    // Fetch class info (needed for time checks + email)
    const cls = await Class.findByPk(classId, {
      include: [{ model: User, as: 'teacher', attributes: ['id', 'name'] }]
    });

    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    // ✅ Block if class hasn't started yet
    if (!hasClassStarted(cls)) {
      const classStart = new Date(`${cls.classDate}T${cls.startTime}`);
      return res.status(403).json({
        success: false,
        message: `Attendance cannot be marked before class starts at ${cls.startTime} on ${cls.classDate}.`,
        startsAt: classStart.toISOString(),
      });
    }

    // ✅ Block if attendance is locked (more than 2 days old)
    if (isAttendanceLocked(cls)) {
      return res.status(403).json({
        success: false,
        message: `Attendance for this class is locked. It can only be marked or edited within 2 days of the class start time.`,
      });
    }

    const results = [];

    for (const record of attendanceData) {
      const [att, created] = await Attendance.findOrCreate({
        where: { studentId: record.studentId, classId, date },
        defaults: {
          teacherId: req.user.id,
          status: record.status,
          remarks: record.remarks || ''
        }
      });

      if (!created) {
        await att.update({
          status: record.status,
          remarks: record.remarks || '',
          teacherId: req.user.id
        });
      }

      results.push(att);

      // ✅ Send absent email immediately when student is marked absent
      if (record.status === 'absent') {
        const student = await User.findByPk(record.studentId, {
          attributes: ['id', 'name', 'email']
        });

        if (student && student.email) {
          sendAbsentEmail({
            studentName:  student.name,
            studentEmail: student.email,
            className:    cls?.name    || 'N/A',
            subject:      cls?.subject || 'N/A',
            date,
            teacher:      cls?.teacher?.name || req.user.name || 'Teacher',
          }).catch(err => console.error('Email error:', err.message));
        }
      }
    }

    res.json({ success: true, message: 'Attendance marked', results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET ATTENDANCE BY CLASS
// GET /api/attendance/class/:classId
// ─────────────────────────────────────────────────────────────────────────────
exports.getAttendanceByClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const { date, startDate, endDate } = req.query;
    const where = { classId };
    if (date) where.date = date;
    if (startDate && endDate) where.date = { [Op.between]: [startDate, endDate] };

    const records = await Attendance.findAll({
      where,
      include: [
        { model: User,  as: 'student', attributes: ['id', 'name', 'email', 'studentId'] },
        { model: User,  as: 'teacher', attributes: ['id', 'name'] },
        { model: Class, as: 'class',   attributes: ['id', 'name', 'subject', 'classDate', 'startTime', 'endTime'] },
      ],
      order: [['date', 'DESC'], ['createdAt', 'DESC']],
    });

    // ✅ Include lock status so frontend can show locked badge
    const cls = await Class.findByPk(classId);
    const locked = cls ? isAttendanceLocked(cls) : false;

    res.json({ success: true, records, locked });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET STUDENT ATTENDANCE
// GET /api/attendance/student/:studentId
// ─────────────────────────────────────────────────────────────────────────────
exports.getStudentAttendance = async (req, res) => {
  try {
    const studentId = req.params.studentId || req.user.id;
    const { classId, startDate, endDate } = req.query;
    const where = { studentId };
    if (classId) where.classId = classId;
    if (startDate && endDate) where.date = { [Op.between]: [startDate, endDate] };

    const records = await Attendance.findAll({
      where,
      include: [
        { model: Class, as: 'class',   attributes: ['id', 'name', 'subject', 'classDate', 'startTime', 'endTime'] },
        { model: User,  as: 'teacher', attributes: ['id', 'name'] },
      ],
      order: [['date', 'DESC']],
    });

    const stats = {
      total:   records.length,
      present: records.filter(r => r.status === 'present').length,
      absent:  records.filter(r => r.status === 'absent').length,
      late:    records.filter(r => r.status === 'late').length,
      excused: records.filter(r => r.status === 'excused').length,
    };
    stats.percentage = stats.total > 0
      ? ((stats.present + stats.late) / stats.total * 100).toFixed(2)
      : 0;

    res.json({ success: true, records, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET ATTENDANCE SUMMARY
// GET /api/attendance/summary
// ─────────────────────────────────────────────────────────────────────────────
exports.getAttendanceSummary = async (req, res) => {
  try {
    const { classId, startDate, endDate } = req.query;
    const where = {};
    if (classId) where.classId = classId;
    if (startDate && endDate) where.date = { [Op.between]: [startDate, endDate] };

    const records = await Attendance.findAll({
      where,
      include: [
        { model: User,  as: 'student', attributes: ['id', 'name', 'email', 'studentId', 'department'] },
        { model: Class, as: 'class',   attributes: ['id', 'name', 'subject'] },
      ],
    });

    const studentMap = {};
    records.forEach(r => {
      const sid = r.studentId;
      if (!studentMap[sid]) {
        studentMap[sid] = { student: r.student, total: 0, present: 0, absent: 0, late: 0, excused: 0 };
      }
      studentMap[sid].total++;
      studentMap[sid][r.status]++;
    });

    const summary = Object.values(studentMap).map(s => ({
      ...s,
      percentage: s.total > 0 ? (((s.present + s.late) / s.total) * 100).toFixed(2) : 0
    }));

    res.json({ success: true, summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};