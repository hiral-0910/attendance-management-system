// const { DataTypes } = require('sequelize');
// const sequelize = require('../config/database');

// const Leave = sequelize.define('Leave', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

//   userId: { type: DataTypes.INTEGER, allowNull: false },       // who applied (student or teacher)

//   fromDate: { type: DataTypes.DATEONLY, allowNull: false },
//   toDate:   { type: DataTypes.DATEONLY, allowNull: false },
//   reason:   { type: DataTypes.TEXT, allowNull: false },

//   status: {
//     type: DataTypes.ENUM('pending', 'approved', 'rejected'),
//     defaultValue: 'pending',
//   },

//   adminRemark: { type: DataTypes.TEXT, allowNull: true },      // optional note from admin
//   reviewedBy:  { type: DataTypes.INTEGER, allowNull: true },   // admin who acted
//   reviewedAt:  { type: DataTypes.DATE, allowNull: true },

// }, { timestamps: true });

// module.exports = Leave;


const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Leave = sequelize.define('Leave', {
  id:     { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },

  // ─── Day Leave fields (existing) ─────────────────────────────────────────
  fromDate: { type: DataTypes.DATEONLY, allowNull: true },  // null for lecture leave
  toDate:   { type: DataTypes.DATEONLY, allowNull: true },  // null for lecture leave
  reason:   { type: DataTypes.TEXT,     allowNull: false },

  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending',
  },

  adminRemark: { type: DataTypes.TEXT, allowNull: true },
  reviewedBy:  { type: DataTypes.INTEGER, allowNull: true },
  reviewedAt:  { type: DataTypes.DATE,    allowNull: true },

  // ─── NEW: Lecture Leave fields ────────────────────────────────────────────
  // 'day'     = full day leave (existing, approved by admin)
  // 'lecture' = single class leave (new, approved by teacher)
  leaveType: {
    type: DataTypes.ENUM('day', 'lecture'),
    defaultValue: 'day',
    allowNull: false,
  },

  // Only set for lecture leaves — which class this leave is for
  classId: { type: DataTypes.INTEGER, allowNull: true },

}, { timestamps: true });

module.exports = Leave;