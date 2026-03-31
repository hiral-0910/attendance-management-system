// const { User } = require('../models');
// const { Op } = require('sequelize');

// exports.addUser = async (req, res) => {
//   try {
//     const { name, email, password, role, phone, department, employeeId, studentId } = req.body;
//     if (!['teacher', 'student'].includes(role)) {
//       return res.status(400).json({ success: false, message: 'Can only add teacher or student' });
//     }
//     const user = await User.create({ name, email, password, role, phone, department, employeeId, studentId });
//     res.status(201).json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department } });
//   } catch (err) {
//     if (err.name === 'SequelizeUniqueConstraintError') {
//       return res.status(400).json({ success: false, message: 'Email already exists' });
//     }
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// exports.getUsers = async (req, res) => {
//   try {
//     const { role, search } = req.query;
//     const where = { isActive: true };
//     if (role) where.role = role;
//     if (search) {
//       where[Op.or] = [
//         { name: { [Op.like]: `%${search}%` } },
//         { email: { [Op.like]: `%${search}%` } },
//         { department: { [Op.like]: `%${search}%` } },
//       ];
//     }
//     const users = await User.findAll({ where, attributes: { exclude: ['password'] }, order: [['createdAt', 'DESC']] });
//     res.json({ success: true, users });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// exports.getUserById = async (req, res) => {
//   try {
//     const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
//     if (!user) return res.status(404).json({ success: false, message: 'User not found' });
//     res.json({ success: true, user });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// exports.updateUser = async (req, res) => {
//   try {
//     const user = await User.findByPk(req.params.id);
//     if (!user) return res.status(404).json({ success: false, message: 'User not found' });
//     const { name, email, phone, department, isActive, employeeId, studentId } = req.body;
//     await user.update({ name, email, phone, department, isActive, employeeId, studentId });
//     res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// exports.deleteUser = async (req, res) => {
//   try {
//     const user = await User.findByPk(req.params.id);
//     if (!user) return res.status(404).json({ success: false, message: 'User not found' });
//     await user.update({ isActive: false });
//     res.json({ success: true, message: 'User deactivated successfully' });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// exports.getDashboardStats = async (req, res) => {
//   try {
//     const [totalStudents, totalTeachers, totalAdmins] = await Promise.all([
//       User.count({ where: { role: 'student', isActive: true } }),
//       User.count({ where: { role: 'teacher', isActive: true } }),
//       User.count({ where: { role: 'admin', isActive: true } }),
//     ]);
//     res.json({ success: true, stats: { totalStudents, totalTeachers, totalAdmins } });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };



const { User } = require('../models');
const { Op } = require('sequelize');

exports.addUser = async (req, res) => {
  try {
    // ✅ Added `semester` here
    const { name, email, password, role, phone, department, employeeId, studentId, semester } = req.body;
    if (!['teacher', 'student'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Can only add teacher or student' });
    }
    const user = await User.create({ name, email, password, role, phone, department, employeeId, studentId, semester });
    res.status(201).json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department, semester: user.semester } });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const where = { isActive: true };
    if (role) where.role = role;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { department: { [Op.like]: `%${search}%` } },
      ];
    }
    const users = await User.findAll({ where, attributes: { exclude: ['password'] }, order: [['createdAt', 'DESC']] });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // ✅ Added `semester` here
    const { name, email, phone, department, isActive, employeeId, studentId, semester } = req.body;
    await user.update({ name, email, phone, department, isActive, employeeId, studentId, semester });

    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department, semester: user.semester } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    await user.update({ isActive: false });
    res.json({ success: true, message: 'User deactivated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalStudents, totalTeachers, totalAdmins] = await Promise.all([
      User.count({ where: { role: 'student', isActive: true } }),
      User.count({ where: { role: 'teacher', isActive: true } }),
      User.count({ where: { role: 'admin', isActive: true } }),
    ]);
    res.json({ success: true, stats: { totalStudents, totalTeachers, totalAdmins } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};