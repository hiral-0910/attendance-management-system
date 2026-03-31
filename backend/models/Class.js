const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Class = sequelize.define('Class', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  subject: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  teacherId: { type: DataTypes.INTEGER, allowNull: true },
  // schedule: { type: DataTypes.STRING(200), allowNull: true },
  room: { type: DataTypes.STRING(50), allowNull: true },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },

  //✅ Filter students by department when enrolling
  department: { type: DataTypes.STRING(100), allowNull: true },
 
  // ✅ NEW: Filter students by semester when enrolling (e.g. 5 = 5th semester)
  semester: { type: DataTypes.INTEGER, allowNull: true },
  

  // ✅ NEW: Timetable fields
  classDate:   { type: DataTypes.DATEONLY,    allowNull: true  },  // e.g. "2026-03-25"
  startTime:   { type: DataTypes.TIME,        allowNull: true  },  // e.g. "10:00:00"
  endTime:     { type: DataTypes.TIME,        allowNull: true  },  // e.g. "11:00:00"

  // ✅ Auto-set to true by cron job after 2 days
  // Expired classes are hidden from lists but attendance records remain
  // isExpired:   { type: DataTypes.BOOLEAN,     defaultValue: false },

}, { timestamps: true });

module.exports = Class;
