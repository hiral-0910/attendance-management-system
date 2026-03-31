
// // const { Op } = require('sequelize');
// // const { Class, User, Enrollment } = require('../models');

// // // ─────────────────────────────────────────────────────────────────────────────
// // // ✅ REUSABLE CONFLICT CHECKER
// // // Used by both createClass and updateClass
// // // excludeId → pass current class id on update to ignore itself
// // // ─────────────────────────────────────────────────────────────────────────────
// // const checkConflicts = async ({ schedule, room, teacherId, excludeId = null }) => {
// //   if (!schedule) return null;

// //   const baseWhere = {
// //     schedule,
// //     isActive: true,
// //     ...(excludeId && { id: { [Op.ne]: excludeId } }),
// //   };

// //   // 1. Room conflict
// //   if (room) {
// //     const roomConflict = await Class.findOne({ where: { ...baseWhere, room } });
// //     if (roomConflict) {
// //       return {
// //         field: 'room',
// //         message: `Room "${room}" is already booked for "${schedule}". Please choose a different room or time.`,
// //       };
// //     }
// //   }

// //   // 2. Teacher conflict
// //   if (teacherId) {
// //     const teacherConflict = await Class.findOne({ where: { ...baseWhere, teacherId } });
// //     if (teacherConflict) {
// //       return {
// //         field: 'teacher',
// //         message: `This teacher already has a class at "${schedule}". Please choose a different teacher or time.`,
// //       };
// //     }
// //   }

// //   return null;
// // };

// // // ─────────────────────────────────────────────
// // // CREATE CLASS
// // // ─────────────────────────────────────────────
// // exports.createClass = async (req, res) => {
// //   try {
// //     const { name, subject, description, teacherId, schedule, room, department, semester } = req.body;

// //     // ✅ Check conflicts before creating
// //     const conflict = await checkConflicts({ schedule, room, teacherId });
// //     if (conflict) {
// //       return res.status(409).json({ success: false, message: conflict.message, field: conflict.field });
// //     }

// //     const cls = await Class.create({
// //       name, subject, description,
// //       teacherId, schedule, room,
// //       department, semester,
// //     });

// //     res.status(201).json({ success: true, class: cls });
// //   } catch (err) {
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // };

// // // ─────────────────────────────────────────────
// // // GET ALL CLASSES
// // // ─────────────────────────────────────────────
// // exports.getClasses = async (req, res) => {
// //   try {
// //     const where = { isActive: true };
// //     if (req.user.role === 'teacher') where.teacherId = req.user.id;

// //     const classes = await Class.findAll({
// //       where,
// //       include: [{ model: User, as: 'teacher', attributes: ['id', 'name', 'email'] }],
// //       order: [['createdAt', 'DESC']],
// //     });

// //     res.json({ success: true, classes });
// //   } catch (err) {
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // };

// // // ─────────────────────────────────────────────
// // // GET CLASS BY ID
// // // ─────────────────────────────────────────────
// // exports.getClassById = async (req, res) => {
// //   try {
// //     const cls = await Class.findByPk(req.params.id, {
// //       include: [
// //         { model: User, as: 'teacher', attributes: ['id', 'name', 'email'] },
// //         {
// //           model: Enrollment, as: 'enrollments',
// //           include: [{
// //             model: User, as: 'student',
// //             attributes: ['id', 'name', 'email', 'studentId', 'department', 'semester'],
// //           }],
// //         },
// //       ],
// //     });

// //     if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });
// //     res.json({ success: true, class: cls });
// //   } catch (err) {
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // };

// // // ─────────────────────────────────────────────
// // // UPDATE CLASS
// // // ─────────────────────────────────────────────
// // exports.updateClass = async (req, res) => {
// //   try {
// //     const cls = await Class.findByPk(req.params.id);
// //     if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

// //     // ✅ Use updated values if provided, else fall back to existing values
// //     const schedule  = req.body.schedule  ?? cls.schedule;
// //     const room      = req.body.room      ?? cls.room;
// //     const teacherId = req.body.teacherId ?? cls.teacherId;

// //     // ✅ excludeId prevents class conflicting with itself
// //     const conflict = await checkConflicts({ schedule, room, teacherId, excludeId: cls.id });
// //     if (conflict) {
// //       return res.status(409).json({ success: false, message: conflict.message, field: conflict.field });
// //     }

// //     await cls.update(req.body);
// //     res.json({ success: true, class: cls });
// //   } catch (err) {
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // };

// // // ─────────────────────────────────────────────
// // // DELETE CLASS (soft delete)
// // // ─────────────────────────────────────────────
// // exports.deleteClass = async (req, res) => {
// //   try {
// //     const cls = await Class.findByPk(req.params.id);
// //     if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

// //     await cls.update({ isActive: false });
// //     res.json({ success: true, message: 'Class deleted' });
// //   } catch (err) {
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // };

// // // ─────────────────────────────────────────────
// // // GET ELIGIBLE STUDENTS FOR ENROLLMENT
// // // GET /api/classes/:classId/eligible-students
// // // ─────────────────────────────────────────────
// // exports.getEligibleStudents = async (req, res) => {
// //   try {
// //     const { classId } = req.params;

// //     const cls = await Class.findByPk(classId);
// //     if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

// //     const where = { role: 'student', isActive: true };
// //     if (cls.department) where.department = cls.department;
// //     if (cls.semester)   where.semester   = cls.semester;

// //     const alreadyEnrolled = await Enrollment.findAll({ where: { classId }, attributes: ['studentId'] });
// //     const enrolledIds = alreadyEnrolled.map(e => e.studentId);
// //     if (enrolledIds.length > 0) where.id = { [Op.notIn]: enrolledIds };

// //     const students = await User.findAll({
// //       where,
// //       attributes: ['id', 'name', 'email', 'studentId', 'department', 'semester'],
// //       order: [['name', 'ASC']],
// //     });

// //     res.json({
// //       success: true,
// //       filter: { department: cls.department || 'All', semester: cls.semester || 'All' },
// //       total: students.length,
// //       students,
// //     });
// //   } catch (err) {
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // };

// // // ─────────────────────────────────────────────
// // // ENROLL STUDENT
// // // POST /api/classes/:classId/enroll
// // // ─────────────────────────────────────────────
// // exports.enrollStudent = async (req, res) => {
// //   try {
// //     const { studentId } = req.body;
// //     const { classId }   = req.params;

// //     const exists = await Enrollment.findOne({ where: { studentId, classId } });
// //     if (exists) return res.status(400).json({ success: false, message: 'Student already enrolled' });

// //     const [cls, student] = await Promise.all([
// //       Class.findByPk(classId),
// //       User.findByPk(studentId, { attributes: ['id', 'name', 'department', 'semester'] }),
// //     ]);

// //     if (!cls)     return res.status(404).json({ success: false, message: 'Class not found' });
// //     if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

// //     if (cls.department && student.department !== cls.department) {
// //       return res.status(400).json({
// //         success: false,
// //         message: `Department mismatch — student is in "${student.department}" but class requires "${cls.department}".`,
// //       });
// //     }

// //     if (cls.semester && student.semester !== cls.semester) {
// //       return res.status(400).json({
// //         success: false,
// //         message: `Semester mismatch — student is in semester ${student.semester} but class is for semester ${cls.semester}.`,
// //       });
// //     }

// //     const enrollment = await Enrollment.create({ studentId, classId });
// //     res.status(201).json({ success: true, enrollment });
// //   } catch (err) {
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // };

// // // ─────────────────────────────────────────────
// // // GET STUDENT'S CLASSES
// // // ─────────────────────────────────────────────
// // exports.getStudentClasses = async (req, res) => {
// //   try {
// //     const enrollments = await Enrollment.findAll({
// //       where: { studentId: req.user.id },
// //       include: [{
// //         model: Class, as: 'class',
// //         include: [{ model: User, as: 'teacher', attributes: ['id', 'name'] }],
// //       }],
// //     });

// //     res.json({ success: true, classes: enrollments.map(e => e.class) });
// //   } catch (err) {
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // };





// const { Op } = require('sequelize');
// const { Class, User, Enrollment } = require('../models');

// // ─────────────────────────────────────────────────────────────────────────────
// // REUSABLE CONFLICT CHECKER
// // Checks room + teacher conflicts for same date + startTime
// // excludeId → pass current class id on update to ignore itself
// // ─────────────────────────────────────────────────────────────────────────────
// const checkConflicts = async ({ classDate, startTime, room, teacherId, excludeId = null }) => {
//   if (!classDate || !startTime) return null;

//   const baseWhere = {
//     classDate,
//     startTime,
//     isActive: true,
//     isExpired: false,
//     ...(excludeId && { id: { [Op.ne]: excludeId } }),
//   };

//   // 1. Room conflict
//   if (room) {
//     const roomConflict = await Class.findOne({ where: { ...baseWhere, room } });
//     if (roomConflict) {
//       return {
//         field: 'room',
//         message: `Room "${room}" is already booked on ${classDate} at ${startTime}. Please choose a different room or time.`,
//       };
//     }
//   }

//   // 2. Teacher conflict
//   if (teacherId) {
//     const teacherConflict = await Class.findOne({ where: { ...baseWhere, teacherId } });
//     if (teacherConflict) {
//       return {
//         field: 'teacher',
//         message: `This teacher already has a class on ${classDate} at ${startTime}. Please choose a different teacher or time.`,
//       };
//     }
//   }

//   return null;
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // CREATE CLASS
// // ─────────────────────────────────────────────────────────────────────────────
// exports.createClass = async (req, res) => {
//   try {
//     const {
//       name, subject, description,
//       teacherId, schedule, room,
//       department, semester,
//       classDate, startTime, endTime,  // ✅ NEW timetable fields
//     } = req.body;

//     // ✅ Conflict check using date + time
//     const conflict = await checkConflicts({ classDate, startTime, room, teacherId });
//     if (conflict) {
//       return res.status(409).json({ success: false, message: conflict.message, field: conflict.field });
//     }

//     const cls = await Class.create({
//       name, subject, description,
//       teacherId, schedule, room,
//       department, semester,
//       classDate, startTime, endTime,
//     });

//     res.status(201).json({ success: true, class: cls });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // GET ALL CLASSES
// // Excludes expired classes from active list
// // ─────────────────────────────────────────────────────────────────────────────
// exports.getClasses = async (req, res) => {
//   try {
//     const where = { isActive: true, isExpired: false }; // ✅ hide expired
//     if (req.user.role === 'teacher') where.teacherId = req.user.id;

//     const classes = await Class.findAll({
//       where,
//       include: [{ model: User, as: 'teacher', attributes: ['id', 'name', 'email'] }],
//       order: [
//         ['classDate', 'ASC'],   // ✅ sort by date
//         ['startTime', 'ASC'],   // then by time
//         ['createdAt', 'DESC'],
//       ],
//     });

//     res.json({ success: true, classes });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // GET CLASS BY ID
// // ─────────────────────────────────────────────────────────────────────────────
// exports.getClassById = async (req, res) => {
//   try {
//     const cls = await Class.findByPk(req.params.id, {
//       include: [
//         { model: User, as: 'teacher', attributes: ['id', 'name', 'email'] },
//         {
//           model: Enrollment, as: 'enrollments',
//           include: [{
//             model: User, as: 'student',
//             attributes: ['id', 'name', 'email', 'studentId', 'department', 'semester'],
//           }],
//         },
//       ],
//     });

//     if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });
//     res.json({ success: true, class: cls });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // UPDATE CLASS
// // ─────────────────────────────────────────────────────────────────────────────
// exports.updateClass = async (req, res) => {
//   try {
//     const cls = await Class.findByPk(req.params.id);
//     if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

//     const classDate = req.body.classDate ?? cls.classDate;
//     const startTime = req.body.startTime ?? cls.startTime;
//     const room      = req.body.room      ?? cls.room;
//     const teacherId = req.body.teacherId ?? cls.teacherId;

//     const conflict = await checkConflicts({ classDate, startTime, room, teacherId, excludeId: cls.id });
//     if (conflict) {
//       return res.status(409).json({ success: false, message: conflict.message, field: conflict.field });
//     }

//     await cls.update(req.body);
//     res.json({ success: true, class: cls });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // DELETE CLASS (soft delete)
// // ─────────────────────────────────────────────────────────────────────────────
// exports.deleteClass = async (req, res) => {
//   try {
//     const cls = await Class.findByPk(req.params.id);
//     if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });
//     await cls.update({ isActive: false });
//     res.json({ success: true, message: 'Class deleted' });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // GET ELIGIBLE STUDENTS
// // ─────────────────────────────────────────────────────────────────────────────
// exports.getEligibleStudents = async (req, res) => {
//   try {
//     const { classId } = req.params;
//     const cls = await Class.findByPk(classId);
//     if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

//     const where = { role: 'student', isActive: true };
//     if (cls.department) where.department = cls.department;
//     if (cls.semester)   where.semester   = cls.semester;

//     const alreadyEnrolled = await Enrollment.findAll({ where: { classId }, attributes: ['studentId'] });
//     const enrolledIds = alreadyEnrolled.map(e => e.studentId);
//     if (enrolledIds.length > 0) where.id = { [Op.notIn]: enrolledIds };

//     const students = await User.findAll({
//       where,
//       attributes: ['id', 'name', 'email', 'studentId', 'department', 'semester'],
//       order: [['name', 'ASC']],
//     });

//     res.json({
//       success: true,
//       filter: { department: cls.department || 'All', semester: cls.semester || 'All' },
//       total: students.length,
//       students,
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // ENROLL STUDENT
// // ─────────────────────────────────────────────────────────────────────────────
// exports.enrollStudent = async (req, res) => {
//   try {
//     const { studentId } = req.body;
//     const { classId }   = req.params;

//     const exists = await Enrollment.findOne({ where: { studentId, classId } });
//     if (exists) return res.status(400).json({ success: false, message: 'Student already enrolled' });

//     const [cls, student] = await Promise.all([
//       Class.findByPk(classId),
//       User.findByPk(studentId, { attributes: ['id', 'name', 'department', 'semester'] }),
//     ]);

//     if (!cls)     return res.status(404).json({ success: false, message: 'Class not found' });
//     if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

//     if (cls.department && student.department !== cls.department) {
//       return res.status(400).json({
//         success: false,
//         message: `Department mismatch — student is in "${student.department}" but class requires "${cls.department}".`,
//       });
//     }

//     if (cls.semester && student.semester !== cls.semester) {
//       return res.status(400).json({
//         success: false,
//         message: `Semester mismatch — student is in semester ${student.semester} but class is for semester ${cls.semester}.`,
//       });
//     }

//     const enrollment = await Enrollment.create({ studentId, classId });
//     res.status(201).json({ success: true, enrollment });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // GET STUDENT'S CLASSES
// // ─────────────────────────────────────────────────────────────────────────────
// exports.getStudentClasses = async (req, res) => {
//   try {
//     const enrollments = await Enrollment.findAll({
//       where: { studentId: req.user.id },
//       include: [{
//         model: Class, as: 'class',
//         where: { isActive: true, isExpired: false }, // ✅ hide expired
//         include: [{ model: User, as: 'teacher', attributes: ['id', 'name'] }],
//       }],
//     });

//     res.json({ success: true, classes: enrollments.map(e => e.class) });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };



const { Op } = require('sequelize');
const { Class, User, Enrollment } = require('../models');

// ─────────────────────────────────────────────────────────────────────────────
// REUSABLE CONFLICT CHECKER
// ─────────────────────────────────────────────────────────────────────────────
const checkConflicts = async ({ classDate, startTime, room, teacherId, excludeId = null }) => {
  if (!classDate || !startTime) return null;

  const baseWhere = {
    classDate,
    startTime,
    isActive: true,
    ...(excludeId && { id: { [Op.ne]: excludeId } }),
  };

  if (room) {
    const roomConflict = await Class.findOne({ where: { ...baseWhere, room } });
    if (roomConflict) {
      return {
        field: 'room',
        message: `Room "${room}" is already booked on ${classDate} at ${startTime}. Please choose a different room or time.`,
      };
    }
  }

  if (teacherId) {
    const teacherConflict = await Class.findOne({ where: { ...baseWhere, teacherId } });
    if (teacherConflict) {
      return {
        field: 'teacher',
        message: `This teacher already has a class on ${classDate} at ${startTime}. Please choose a different teacher or time.`,
      };
    }
  }

  return null;
};

// ─────────────────────────────────────────────────────────────────────────────
// CREATE CLASS
// ─────────────────────────────────────────────────────────────────────────────
exports.createClass = async (req, res) => {
  try {
    const { name, subject, description, teacherId, schedule, room, department, semester, classDate, startTime, endTime } = req.body;

    const conflict = await checkConflicts({ classDate, startTime, room, teacherId });
    if (conflict) {
      return res.status(409).json({ success: false, message: conflict.message, field: conflict.field });
    }

    const cls = await Class.create({
      name, subject, description,
      teacherId, schedule, room,
      department, semester,
      classDate, startTime, endTime,
    });

    res.status(201).json({ success: true, class: cls });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET ALL CLASSES
// ✅ No isExpired filter — all active classes show forever
// ─────────────────────────────────────────────────────────────────────────────
exports.getClasses = async (req, res) => {
  try {
    const where = { isActive: true }; // ✅ removed isExpired filter
    if (req.user.role === 'teacher') where.teacherId = req.user.id;

    const classes = await Class.findAll({
      where,
      include: [{ model: User, as: 'teacher', attributes: ['id', 'name', 'email'] }],
      order: [
        ['classDate', 'DESC'],
        ['startTime', 'DESC'],
        ['createdAt', 'DESC'],
      ],
    });

    res.json({ success: true, classes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET CLASS BY ID
// ─────────────────────────────────────────────────────────────────────────────
exports.getClassById = async (req, res) => {
  try {
    const cls = await Class.findByPk(req.params.id, {
      include: [
        { model: User, as: 'teacher', attributes: ['id', 'name', 'email'] },
        {
          model: Enrollment, as: 'enrollments',
          include: [{
            model: User, as: 'student',
            attributes: ['id', 'name', 'email', 'studentId', 'department', 'semester'],
          }],
        },
      ],
    });

    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    // ✅ Send lock status with class data so frontend can show locked state
    const locked = isAttendanceLocked(cls);
    res.json({ success: true, class: cls, locked });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// ✅ HELPER: Is attendance locked for this class?
// Locked = more than 2 days since classDate + startTime
// ─────────────────────────────────────────────────────────────────────────────
const isAttendanceLocked = (cls) => {
  if (!cls.classDate || !cls.startTime) return false;
  const classStart = new Date(`${cls.classDate}T${cls.startTime}`);
  const diffDays = (new Date() - classStart) / (1000 * 60 * 60 * 24);
  return diffDays > 2;
};

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE CLASS
// ─────────────────────────────────────────────────────────────────────────────
exports.updateClass = async (req, res) => {
  try {
    const cls = await Class.findByPk(req.params.id);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    const classDate = req.body.classDate ?? cls.classDate;
    const startTime = req.body.startTime ?? cls.startTime;
    const room      = req.body.room      ?? cls.room;
    const teacherId = req.body.teacherId ?? cls.teacherId;

    const conflict = await checkConflicts({ classDate, startTime, room, teacherId, excludeId: cls.id });
    if (conflict) {
      return res.status(409).json({ success: false, message: conflict.message, field: conflict.field });
    }

    await cls.update(req.body);
    res.json({ success: true, class: cls });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE CLASS (soft delete)
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteClass = async (req, res) => {
  try {
    const cls = await Class.findByPk(req.params.id);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });
    await cls.update({ isActive: false });
    res.json({ success: true, message: 'Class deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET ELIGIBLE STUDENTS
// ─────────────────────────────────────────────────────────────────────────────
exports.getEligibleStudents = async (req, res) => {
  try {
    const { classId } = req.params;
    const cls = await Class.findByPk(classId);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    const where = { role: 'student', isActive: true };
    if (cls.department) where.department = cls.department;
    if (cls.semester)   where.semester   = cls.semester;

    const alreadyEnrolled = await Enrollment.findAll({ where: { classId }, attributes: ['studentId'] });
    const enrolledIds = alreadyEnrolled.map(e => e.studentId);
    if (enrolledIds.length > 0) where.id = { [Op.notIn]: enrolledIds };

    const students = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'studentId', 'department', 'semester'],
      order: [['name', 'ASC']],
    });

    res.json({
      success: true,
      filter: { department: cls.department || 'All', semester: cls.semester || 'All' },
      total: students.length,
      students,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// ENROLL STUDENT
// ─────────────────────────────────────────────────────────────────────────────
exports.enrollStudent = async (req, res) => {
  try {
    const { studentId } = req.body;
    const { classId }   = req.params;

    const exists = await Enrollment.findOne({ where: { studentId, classId } });
    if (exists) return res.status(400).json({ success: false, message: 'Student already enrolled' });

    const [cls, student] = await Promise.all([
      Class.findByPk(classId),
      User.findByPk(studentId, { attributes: ['id', 'name', 'department', 'semester'] }),
    ]);

    if (!cls)     return res.status(404).json({ success: false, message: 'Class not found' });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    if (cls.department && student.department !== cls.department) {
      return res.status(400).json({
        success: false,
        message: `Department mismatch — student is in "${student.department}" but class requires "${cls.department}".`,
      });
    }

    if (cls.semester && student.semester !== cls.semester) {
      return res.status(400).json({
        success: false,
        message: `Semester mismatch — student is in semester ${student.semester} but class is for semester ${cls.semester}.`,
      });
    }

    const enrollment = await Enrollment.create({ studentId, classId });
    res.status(201).json({ success: true, enrollment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET STUDENT'S CLASSES
// ✅ No isExpired filter — all enrolled classes show forever
// ─────────────────────────────────────────────────────────────────────────────
exports.getStudentClasses = async (req, res) => {
  try {
    const enrollments = await Enrollment.findAll({
      where: { studentId: req.user.id },
      include: [{
        model: Class, as: 'class',
        where: { isActive: true }, // ✅ only isActive, no isExpired
        required: true,
        include: [{ model: User, as: 'teacher', attributes: ['id', 'name'] }],
      }],
    });

    res.json({ success: true, classes: enrollments.map(e => e.class) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};