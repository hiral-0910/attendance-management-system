const path = require('path');
const fs = require('fs');
const { User } = require('../models');

// ─────────────────────────────────────────────
// UPLOAD PROFILE PICTURE
// POST /api/profile/avatar
// ─────────────────────────────────────────────
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Delete old avatar file if exists
    if (user.avatar) {
      const oldPath = path.join(__dirname, '..', 'uploads', 'avatars', path.basename(user.avatar));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    // Save new avatar path
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    await user.update({ avatar: avatarUrl });

    res.json({
      success: true,
      message: 'Profile picture updated',
      avatar: avatarUrl,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: avatarUrl,
        department: user.department,
        semester: user.semester,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET MY PROFILE
// GET /api/profile/me
// ─────────────────────────────────────────────
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};