const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
  role: { type: DataTypes.ENUM('admin', 'teacher', 'student'), allowNull: false },
  employeeId: { type: DataTypes.STRING(50), allowNull: true },
  studentId: { type: DataTypes.STRING(50), allowNull: true },
  phone: { type: DataTypes.STRING(20), allowNull: true },
  department: { type: DataTypes.STRING(100), allowNull: true },
  
  // ✅ NEW: Which semester the student is currently in (e.g. 1 to 8)
  semester: { type: DataTypes.INTEGER, allowNull: true },
  profilePic: {
  type: DataTypes.STRING,
  allowNull: true
},
  
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  avatar: { type: DataTypes.STRING(255), allowNull: true },
}, {
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    },
  },
});

User.prototype.validatePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = User;
