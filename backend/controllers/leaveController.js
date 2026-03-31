// const { Leave, User, Attendance, Enrollment, Class } = require('../models');
// const { Op } = require('sequelize');

// // Helper: generate all dates between fromDate and toDate inclusive
// const getDateRange = (fromDate, toDate) => {
//   const dates = [];
//   const current = new Date(fromDate);
//   const end = new Date(toDate);
//   while (current <= end) {
//     dates.push(current.toISOString().split('T')[0]);
//     current.setDate(current.getDate() + 1);
//   }
//   return dates;
// };

// // ─────────────────────────────────────────────────────────────
// // APPLY FOR LEAVE  (student or teacher)
// // POST /api/leaves
// // ─────────────────────────────────────────────────────────────
// exports.applyLeave = async (req, res) => {
//   try {
//     const { fromDate, toDate, reason } = req.body;

//     if (!fromDate || !toDate || !reason) {
//       return res.status(400).json({ success: false, message: 'fromDate, toDate and reason are required' });
//     }
//     if (new Date(fromDate) > new Date(toDate)) {
//       return res.status(400).json({ success: false, message: 'fromDate cannot be after toDate' });
//     }

//     // Prevent duplicate pending leave for same date range
//     const conflict = await Leave.findOne({
//       where: {
//         userId: req.user.id,
//         status: 'pending',
//         fromDate: { [Op.lte]: toDate },
//         toDate:   { [Op.gte]: fromDate },
//       },
//     });
//     if (conflict) {
//       return res.status(400).json({ success: false, message: 'You already have a pending leave for overlapping dates' });
//     }

//     const leave = await Leave.create({
//       userId: req.user.id,
//       fromDate,
//       toDate,
//       reason,
//     });

//     res.status(201).json({ success: true, message: 'Leave applied successfully', leave });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────
// // GET MY LEAVES  (student or teacher sees own leaves)
// // GET /api/leaves/my
// // ─────────────────────────────────────────────────────────────
// exports.getMyLeaves = async (req, res) => {
//   try {
//     const leaves = await Leave.findAll({
//       where: { userId: req.user.id },
//       include: [{ model: User, as: 'reviewer', attributes: ['id', 'name'], required: false }],
//       order: [['createdAt', 'DESC']],
//     });
//     res.json({ success: true, leaves });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────
// // GET ALL LEAVES  (admin sees everyone)
// // GET /api/leaves  ?status=pending&role=student
// // ─────────────────────────────────────────────────────────────
// exports.getAllLeaves = async (req, res) => {
//   try {
//     const { status, role } = req.query;
//     const where = {};
//     if (status) where.status = status;

//     // Filter by user role if provided
//     const userWhere = { isActive: true };
//     if (role) userWhere.role = role;

//     const leaves = await Leave.findAll({
//       where,
//       include: [
//         { model: User, as: 'applicant', where: userWhere, attributes: ['id', 'name', 'email', 'role', 'department', 'studentId', 'employeeId', 'semester'] },
//         { model: User, as: 'reviewer', attributes: ['id', 'name'], required: false },
//       ],
//       order: [['createdAt', 'DESC']],
//     });

//     res.json({ success: true, leaves });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────
// // APPROVE LEAVE  (admin only)
// // PUT /api/leaves/:id/approve
// // ✅ Auto marks attendance as "present" for approved leave dates
// // ─────────────────────────────────────────────────────────────
// exports.approveLeave = async (req, res) => {
//   try {
//     const { adminRemark } = req.body;
//     const leave = await Leave.findByPk(req.params.id, {
//       include: [{ model: User, as: 'applicant', attributes: ['id', 'role'] }],
//     });

//     if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
//     if (leave.status !== 'pending') {
//       return res.status(400).json({ success: false, message: `Leave is already ${leave.status}` });
//     }

//     // 1. Update leave status
//     await leave.update({
//       status: 'approved',
//       adminRemark: adminRemark || null,
//       reviewedBy: req.user.id,
//       reviewedAt: new Date(),
//     });

//     // 2. ✅ Auto mark attendance as "present" for each date in range
//     const dates = getDateRange(leave.fromDate, leave.toDate);

//     if (leave.applicant.role === 'student') {
//       // Find all classes the student is enrolled in
//       const enrollments = await Enrollment.findAll({
//         where: { studentId: leave.userId },
//         attributes: ['classId'],
//       });
//       const classIds = enrollments.map(e => e.classId);

//       // For each date × each class → upsert present attendance
//       for (const date of dates) {
//         for (const classId of classIds) {
//           const [att, created] = await Attendance.findOrCreate({
//             where: { studentId: leave.userId, classId, date },
//             defaults: {
//               teacherId: req.user.id,
//               status: 'present',
//               remarks: `Leave approved: ${leave.reason}`,
//             },
//           });
//           if (!created && att.status !== 'present') {
//             await att.update({
//               status: 'present',
//               remarks: `Leave approved: ${leave.reason}`,
//             });
//           }
//         }
//       }
//     }
//     // Note: for teachers, attendance marking is not applicable — leave is just recorded

//     res.json({ success: true, message: 'Leave approved and attendance marked as present', leave });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────
// // REJECT LEAVE  (admin only)
// // PUT /api/leaves/:id/reject
// // ─────────────────────────────────────────────────────────────
// exports.rejectLeave = async (req, res) => {
//   try {
//     const { adminRemark } = req.body;
//     const leave = await Leave.findByPk(req.params.id);

//     if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
//     if (leave.status !== 'pending') {
//       return res.status(400).json({ success: false, message: `Leave is already ${leave.status}` });
//     }

//     await leave.update({
//       status: 'rejected',
//       adminRemark: adminRemark || null,
//       reviewedBy: req.user.id,
//       reviewedAt: new Date(),
//     });

//     res.json({ success: true, message: 'Leave rejected', leave });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ─────────────────────────────────────────────────────────────
// // DELETE LEAVE  (user can cancel own pending leave)
// // DELETE /api/leaves/:id
// // ─────────────────────────────────────────────────────────────
// exports.deleteLeave = async (req, res) => {
//   try {
//     const leave = await Leave.findByPk(req.params.id);
//     if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
//     if (leave.userId !== req.user.id) {
//       return res.status(403).json({ success: false, message: 'Not authorized' });
//     }
//     if (leave.status !== 'pending') {
//       return res.status(400).json({ success: false, message: 'Only pending leaves can be cancelled' });
//     }
//     await leave.destroy();
//     res.json({ success: true, message: 'Leave cancelled' });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

const { Leave, User, Attendance, Enrollment, Class } = require('../models');
const { Op } = require('sequelize');

// Helper: generate date range
const getDateRange = (fromDate, toDate) => {
  const dates = [];
  const current = new Date(fromDate);
  const end = new Date(toDate);
  while (current <= end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  return dates;
};

// ─────────────────────────────────────────────────────────────
// APPLY DAY LEAVE (student or teacher → admin approves)
// POST /api/leaves
// ─────────────────────────────────────────────────────────────
exports.applyLeave = async (req, res) => {
  try {
    const { fromDate, toDate, reason } = req.body;

    if (!fromDate || !toDate || !reason) {
      return res.status(400).json({ success: false, message: 'fromDate, toDate and reason are required' });
    }
    if (new Date(fromDate) > new Date(toDate)) {
      return res.status(400).json({ success: false, message: 'fromDate cannot be after toDate' });
    }

    const conflict = await Leave.findOne({
      where: {
        userId: req.user.id,
        leaveType: 'day',
        status: 'pending',
        fromDate: { [Op.lte]: toDate },
        toDate:   { [Op.gte]: fromDate },
      },
    });
    if (conflict) {
      return res.status(400).json({ success: false, message: 'You already have a pending leave for overlapping dates' });
    }

    const leave = await Leave.create({
      userId: req.user.id,
      fromDate, toDate, reason,
      leaveType: 'day',
    });

    res.status(201).json({ success: true, message: 'Leave applied successfully', leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// ✅ NEW: APPLY LECTURE LEAVE (student → teacher approves)
// POST /api/leaves/lecture
// ─────────────────────────────────────────────────────────────
exports.applyLectureLeave = async (req, res) => {
  try {
    const { classId, reason } = req.body;

    if (!classId || !reason) {
      return res.status(400).json({ success: false, message: 'classId and reason are required' });
    }

    // Verify student is enrolled in this class
    const enrollment = await Enrollment.findOne({
      where: { studentId: req.user.id, classId },
    });
    if (!enrollment) {
      return res.status(403).json({ success: false, message: 'You are not enrolled in this class' });
    }

    // Get class info for date
    const cls = await Class.findByPk(classId);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    // Prevent duplicate pending lecture leave for same class
    const conflict = await Leave.findOne({
      where: {
        userId: req.user.id,
        classId,
        leaveType: 'lecture',
        status: 'pending',
      },
    });
    if (conflict) {
      return res.status(400).json({ success: false, message: 'You already have a pending leave for this class' });
    }

    const leave = await Leave.create({
      userId: req.user.id,
      classId,
      reason,
      leaveType: 'lecture',
      // Use classDate as both fromDate and toDate for consistency
      fromDate: cls.classDate || new Date().toISOString().split('T')[0],
      toDate:   cls.classDate || new Date().toISOString().split('T')[0],
    });

    res.status(201).json({ success: true, message: 'Lecture leave applied successfully', leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// GET MY LEAVES (student or teacher sees own leaves)
// GET /api/leaves/my
// ─────────────────────────────────────────────────────────────
exports.getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.findAll({
      where: { userId: req.user.id },
      include: [
        { model: User,  as: 'reviewer', attributes: ['id', 'name'], required: false },
        { model: Class, as: 'class', attributes: ['id', 'name', 'subject', 'classDate', 'startTime'], required: false },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, leaves });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// GET ALL LEAVES (admin sees day leaves only)
// GET /api/leaves?status=pending&role=student
// ─────────────────────────────────────────────────────────────
exports.getAllLeaves = async (req, res) => {
  try {
    const { status, role } = req.query;
    const where = { leaveType: 'day' }; // ✅ admin only sees day leaves
    if (status) where.status = status;

    const userWhere = { isActive: true };
    if (role) userWhere.role = role;

    const leaves = await Leave.findAll({
      where,
      include: [
        { model: User, as: 'applicant', where: userWhere, attributes: ['id', 'name', 'email', 'role', 'department', 'studentId', 'employeeId', 'semester'] },
        { model: User, as: 'reviewer',  attributes: ['id', 'name'], required: false },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, leaves });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// ✅ NEW: GET LECTURE LEAVES FOR TEACHER
// Teacher sees only leaves for their classes
// GET /api/leaves/lecture
// ─────────────────────────────────────────────────────────────
exports.getLectureLeaves = async (req, res) => {
  try {
    const { status } = req.query;

    // Get all classes taught by this teacher
    const teacherClasses = await Class.findAll({
      where: { teacherId: req.user.id, isActive: true },
      attributes: ['id'],
    });
    const classIds = teacherClasses.map(c => c.id);

    if (classIds.length === 0) {
      return res.json({ success: true, leaves: [] });
    }

    const where = {
      leaveType: 'lecture',
      classId: { [Op.in]: classIds },
    };
    if (status) where.status = status;

    const leaves = await Leave.findAll({
      where,
      include: [
        { model: User,  as: 'applicant', attributes: ['id', 'name', 'email', 'studentId', 'department', 'semester'] },
        { model: Class, as: 'class',     attributes: ['id', 'name', 'subject', 'classDate', 'startTime', 'endTime', 'room'] },
        { model: User,  as: 'reviewer',  attributes: ['id', 'name'], required: false },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, leaves });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// APPROVE DAY LEAVE (admin only)
// PUT /api/leaves/:id/approve
// ─────────────────────────────────────────────────────────────
exports.approveLeave = async (req, res) => {
  try {
    const { adminRemark } = req.body;
    const leave = await Leave.findByPk(req.params.id, {
      include: [{ model: User, as: 'applicant', attributes: ['id', 'role'] }],
    });

    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Leave is already ${leave.status}` });
    }

    await leave.update({
      status: 'approved',
      adminRemark: adminRemark || null,
      reviewedBy: req.user.id,
      reviewedAt: new Date(),
    });

    // Auto mark attendance as present for each date
    const dates = getDateRange(leave.fromDate, leave.toDate);
    if (leave.applicant.role === 'student') {
      const enrollments = await Enrollment.findAll({
        where: { studentId: leave.userId },
        attributes: ['classId'],
      });
      const classIds = enrollments.map(e => e.classId);

      for (const date of dates) {
        for (const classId of classIds) {
          const [att, created] = await Attendance.findOrCreate({
            where: { studentId: leave.userId, classId, date },
            defaults: { teacherId: req.user.id, status: 'present', remarks: `Day leave approved: ${leave.reason}` },
          });
          if (!created && att.status !== 'present') {
            await att.update({ status: 'present', remarks: `Day leave approved: ${leave.reason}` });
          }
        }
      }
    }

    let message = 'Leave approved';

if (leave.applicant.role === 'student') {
  message = 'Leave approved and attendance marked as present';
} else if (leave.applicant.role === 'teacher') {
  message = 'Teacher leave approved';
}

res.json({ success: true, message, leave });

} catch (err) {
  res.status(500).json({ success: false, message: err.message });
}
};

//     res.json({ success: true, message: 'Leave approved and attendance marked as present', leave });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// ─────────────────────────────────────────────────────────────
// ✅ NEW: APPROVE LECTURE LEAVE (teacher only)
// PUT /api/leaves/:id/approve-lecture
// Marks attendance as Excused for that specific class
// ─────────────────────────────────────────────────────────────
exports.approveLectureLeave = async (req, res) => {
  try {
    const { remark } = req.body;
    const leave = await Leave.findByPk(req.params.id, {
      include: [
        { model: Class, as: 'class', attributes: ['id', 'teacherId', 'classDate', 'name'] },
      ],
    });

    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    if (leave.leaveType !== 'lecture') {
      return res.status(400).json({ success: false, message: 'This is not a lecture leave' });
    }
    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Leave is already ${leave.status}` });
    }

    // Verify this teacher owns the class
    if (leave.class?.teacherId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only approve leaves for your own classes' });
    }

    // Update leave status
    await leave.update({
      status: 'approved',
      adminRemark: remark || null,
      reviewedBy: req.user.id,
      reviewedAt: new Date(),
    });

    // ✅ Mark attendance as Excused for this specific class
    const date = leave.class.classDate || leave.fromDate;
    const [att, created] = await Attendance.findOrCreate({
      where: { studentId: leave.userId, classId: leave.classId, date },
      defaults: {
        teacherId: req.user.id,
        status: 'excused',
        remarks: `Lecture leave approved: ${leave.reason}`,
      },
    });
    if (!created) {
      await att.update({
        status: 'excused',
        remarks: `Lecture leave approved: ${leave.reason}`,
      });
    }

    res.json({ success: true, message: 'Lecture leave approved — attendance marked as Excused', leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// REJECT DAY LEAVE (admin only)
// PUT /api/leaves/:id/reject
// ─────────────────────────────────────────────────────────────
exports.rejectLeave = async (req, res) => {
  try {
    const { adminRemark } = req.body;
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Leave is already ${leave.status}` });
    }
    await leave.update({
      status: 'rejected',
      adminRemark: adminRemark || null,
      reviewedBy: req.user.id,
      reviewedAt: new Date(),
    });
    res.json({ success: true, message: 'Leave rejected', leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// ✅ NEW: REJECT LECTURE LEAVE (teacher only)
// PUT /api/leaves/:id/reject-lecture
// ─────────────────────────────────────────────────────────────
exports.rejectLectureLeave = async (req, res) => {
  try {
    const { remark } = req.body;
    const leave = await Leave.findByPk(req.params.id, {
      include: [{ model: Class, as: 'class', attributes: ['id', 'teacherId'] }],
    });

    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    if (leave.leaveType !== 'lecture') {
      return res.status(400).json({ success: false, message: 'This is not a lecture leave' });
    }
    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Leave is already ${leave.status}` });
    }
    if (leave.class?.teacherId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only reject leaves for your own classes' });
    }

    await leave.update({
      status: 'rejected',
      adminRemark: remark || null,
      reviewedBy: req.user.id,
      reviewedAt: new Date(),
    });

    res.json({ success: true, message: 'Lecture leave rejected', leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE LEAVE (user cancels own pending leave)
// DELETE /api/leaves/:id
// ─────────────────────────────────────────────────────────────
exports.deleteLeave = async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    if (leave.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending leaves can be cancelled' });
    }
    await leave.destroy();
    res.json({ success: true, message: 'Leave cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};