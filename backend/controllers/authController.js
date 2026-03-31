const jwt = require('jsonwebtoken');
const { User } = require('../models');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

exports.registerAdmin = async (req, res) => {
  try {
    const existing = await User.findOne({ where: { role: 'admin' } });
    if (existing) return res.status(400).json({ success: false, message: 'Admin already registered. Only one admin allowed.' });

    const { name, email, password, phone, department } = req.body;
    const user = await User.create({ name, email, password, role: 'admin', phone, department });
    const token = signToken(user.id);
    res.status(201).json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Provide email and password' });

    const user = await User.findOne({ where: { email, isActive: true } });
    if (!user || !(await user.validatePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = signToken(user.id);
    res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

exports.checkAdminExists = async (req, res) => {
  try {
    const admin = await User.findOne({ where: { role: 'admin' } });
    res.json({ success: true, adminExists: !!admin });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
