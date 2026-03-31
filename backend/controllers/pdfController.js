const PDFDocument = require('pdfkit');
const { Attendance, User, Class } = require('../models');
const { Op } = require('sequelize');

exports.generateStudentReport = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { classId, startDate, endDate } = req.query;

    const student = await User.findByPk(studentId, { attributes: { exclude: ['password'] } });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const where = { studentId };
    if (classId) where.classId = classId;
    if (startDate && endDate) where.date = { [Op.between]: [startDate, endDate] };

    const records = await Attendance.findAll({
      where,
      include: [
        { model: Class, as: 'class', attributes: ['id', 'name', 'subject'] },
        { model: User, as: 'teacher', attributes: ['id', 'name'] },
      ],
      order: [['date', 'DESC']],
    });

    const stats = {
      total: records.length,
      present: records.filter(r => r.status === 'present').length,
      absent: records.filter(r => r.status === 'absent').length,
      late: records.filter(r => r.status === 'late').length,
      excused: records.filter(r => r.status === 'excused').length,
    };
    stats.percentage = stats.total > 0 ? ((stats.present + stats.late) / stats.total * 100).toFixed(2) : 0;

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=attendance_${student.name.replace(/\s+/g,'_')}_report.pdf`);
    doc.pipe(res);

    // Header
    doc.rect(0, 0, doc.page.width, 120).fill('#1a1a2e');
    doc.fillColor('#ffffff').fontSize(28).font('Helvetica-Bold').text('ATTENDANCE REPORT', 50, 30, { align: 'center' });
    doc.fontSize(12).font('Helvetica').text('Attendance Management System', 50, 65, { align: 'center' });
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'full' })}`, 50, 85, { align: 'center' });

    // Student Info Box
    doc.rect(50, 140, doc.page.width - 100, 110).fill('#f8f9fa').stroke('#e0e0e0');
    doc.fillColor('#1a1a2e').fontSize(16).font('Helvetica-Bold').text('STUDENT INFORMATION', 70, 155);
    doc.fontSize(11).font('Helvetica');
    doc.fillColor('#333').text(`Name: ${student.name}`, 70, 180);
    doc.text(`Email: ${student.email}`, 70, 198);
    doc.text(`Student ID: ${student.studentId || 'N/A'}`, 70, 216);
    doc.text(`Department: ${student.department || 'N/A'}`, 300, 180);
    doc.text(`Phone: ${student.phone || 'N/A'}`, 300, 198);
    if (startDate && endDate) doc.text(`Period: ${startDate} to ${endDate}`, 300, 216);

    // Stats boxes
    const boxY = 275;
    const boxW = 100;
    const colors = { Total: '#3498db', Present: '#27ae60', Absent: '#e74c3c', Late: '#f39c12', Excused: '#9b59b6' };
    const statEntries = [
      { label: 'Total', value: stats.total, color: '#3498db' },
      { label: 'Present', value: stats.present, color: '#27ae60' },
      { label: 'Absent', value: stats.absent, color: '#e74c3c' },
      { label: 'Late', value: stats.late, color: '#f39c12' },
      { label: 'Excused', value: stats.excused, color: '#9b59b6' },
    ];

    doc.fillColor('#1a1a2e').fontSize(14).font('Helvetica-Bold').text('ATTENDANCE STATISTICS', 50, 260);

    statEntries.forEach((stat, i) => {
      const x = 50 + i * 105;
      doc.rect(x, boxY, boxW, 70).fill(stat.color);
      doc.fillColor('#ffffff').fontSize(24).font('Helvetica-Bold').text(stat.value.toString(), x, boxY + 12, { width: boxW, align: 'center' });
      doc.fontSize(10).font('Helvetica').text(stat.label, x, boxY + 45, { width: boxW, align: 'center' });
    });

    // Percentage bar
    doc.rect(50, 360, doc.page.width - 100, 40).fill('#f8f9fa').stroke('#e0e0e0');
    doc.fillColor('#333').fontSize(12).font('Helvetica-Bold').text(`Attendance Rate: ${stats.percentage}%`, 70, 375);
    const barWidth = (doc.page.width - 180) * (stats.percentage / 100);
    doc.rect(250, 373, doc.page.width - 300, 14).fill('#e0e0e0');
    const barColor = stats.percentage >= 75 ? '#27ae60' : stats.percentage >= 50 ? '#f39c12' : '#e74c3c';
    doc.rect(250, 373, Math.max(barWidth, 0), 14).fill(barColor);

    // Attendance Table
    doc.fillColor('#1a1a2e').fontSize(14).font('Helvetica-Bold').text('DETAILED ATTENDANCE RECORDS', 50, 420);

    // Table header
    const tableTop = 445;
    doc.rect(50, tableTop, doc.page.width - 100, 25).fill('#1a1a2e');
    doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold');
    doc.text('#', 58, tableTop + 8);
    doc.text('Date', 80, tableTop + 8);
    doc.text('Class', 180, tableTop + 8);
    doc.text('Subject', 290, tableTop + 8);
    doc.text('Status', 390, tableTop + 8);
    doc.text('Remarks', 450, tableTop + 8);

    let y = tableTop + 25;
    const statusColors = { present: '#27ae60', absent: '#e74c3c', late: '#f39c12', excused: '#9b59b6' };

    records.forEach((record, index) => {
      if (y > doc.page.height - 80) {
        doc.addPage();
        y = 50;
      }
      const rowColor = index % 2 === 0 ? '#ffffff' : '#f8f9fa';
      doc.rect(50, y, doc.page.width - 100, 22).fill(rowColor);
      doc.fillColor('#333').fontSize(9).font('Helvetica');
      doc.text((index + 1).toString(), 58, y + 7);
      doc.text(record.date, 80, y + 7);
      doc.text((record.class?.name || 'N/A').substring(0, 15), 180, y + 7);
      doc.text((record.class?.subject || 'N/A').substring(0, 15), 290, y + 7);

      const sColor = statusColors[record.status] || '#333';
      doc.rect(385, y + 4, 55, 14).fill(sColor);
      doc.fillColor('#fff').fontSize(8).font('Helvetica-Bold').text(record.status.toUpperCase(), 385, y + 8, { width: 55, align: 'center' });

      doc.fillColor('#333').fontSize(9).font('Helvetica').text((record.remarks || '-').substring(0, 20), 450, y + 7);
      y += 22;
    });

    if (records.length === 0) {
      doc.fillColor('#999').fontSize(12).text('No attendance records found for the selected criteria.', 50, y + 20, { align: 'center' });
    }

    // Footer
    const footerY = doc.page.height - 50;
    doc.rect(0, footerY - 10, doc.page.width, 60).fill('#1a1a2e');
    doc.fillColor('#ffffff').fontSize(9).font('Helvetica').text('Attendance Management System — Confidential Report', 50, footerY, { align: 'center' });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.generateClassReport = async (req, res) => {
  try {
    const { classId } = req.params;
    const { date, startDate, endDate } = req.query;

    const cls = await Class.findByPk(classId, {
      include: [{ model: User, as: 'teacher', attributes: ['id', 'name'] }]
    });
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    const where = { classId };
    if (date) where.date = date;
    if (startDate && endDate) where.date = { [Op.between]: [startDate, endDate] };

    const records = await Attendance.findAll({
      where,
      include: [
        { model: User, as: 'student', attributes: ['id', 'name', 'email', 'studentId'] },
      ],
      order: [['date', 'ASC'], ['createdAt', 'ASC']],
    });

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=class_${cls.name.replace(/\s+/g,'_')}_report.pdf`);
    doc.pipe(res);

    doc.rect(0, 0, doc.page.width, 120).fill('#16213e');
    doc.fillColor('#ffffff').fontSize(26).font('Helvetica-Bold').text('CLASS ATTENDANCE REPORT', 50, 30, { align: 'center' });
    doc.fontSize(13).font('Helvetica').text(`${cls.name} — ${cls.subject}`, 50, 68, { align: 'center' });
    doc.fontSize(10).text(`Generated on ${new Date().toLocaleDateString('en-IN', { dateStyle: 'full' })}`, 50, 90, { align: 'center' });

    doc.rect(50, 140, doc.page.width - 100, 80).fill('#f0f4ff').stroke('#d0d8ff');
    doc.fillColor('#16213e').fontSize(11).font('Helvetica-Bold').text('Class Details', 70, 152);
    doc.fontSize(10).font('Helvetica').fillColor('#333');
    doc.text(`Class: ${cls.name}`, 70, 170);
    doc.text(`Subject: ${cls.subject}`, 70, 185);
    doc.text(`Teacher: ${cls.teacher?.name || 'N/A'}`, 300, 170);
    doc.text(`Room: ${cls.room || 'N/A'}`, 300, 185);

    const tableTop = 250;
    doc.rect(50, tableTop, doc.page.width - 100, 25).fill('#16213e');
    doc.fillColor('#fff').fontSize(10).font('Helvetica-Bold');
    doc.text('Date', 58, tableTop + 8);
    doc.text('Student Name', 130, tableTop + 8);
    doc.text('Student ID', 280, tableTop + 8);
    doc.text('Status', 370, tableTop + 8);
    doc.text('Remarks', 440, tableTop + 8);

    let y = tableTop + 25;
    const statusColors = { present: '#27ae60', absent: '#e74c3c', late: '#f39c12', excused: '#9b59b6' };

    records.forEach((record, i) => {
      if (y > doc.page.height - 80) { doc.addPage(); y = 50; }
      doc.rect(50, y, doc.page.width - 100, 22).fill(i % 2 === 0 ? '#fff' : '#f8f8ff');
      doc.fillColor('#333').fontSize(9).font('Helvetica');
      doc.text(record.date, 58, y + 7);
      doc.text((record.student?.name || 'N/A').substring(0, 18), 130, y + 7);
      doc.text(record.student?.studentId || 'N/A', 280, y + 7);
      doc.rect(365, y + 4, 60, 14).fill(statusColors[record.status] || '#999');
      doc.fillColor('#fff').fontSize(8).font('Helvetica-Bold').text(record.status.toUpperCase(), 365, y + 8, { width: 60, align: 'center' });
      doc.fillColor('#333').fontSize(9).font('Helvetica').text((record.remarks || '-').substring(0, 18), 440, y + 7);
      y += 22;
    });

    if (records.length === 0) {
      doc.fillColor('#999').fontSize(12).text('No attendance records found.', 50, y + 20, { align: 'center' });
    }

    doc.rect(0, doc.page.height - 50, doc.page.width, 50).fill('#16213e');
    doc.fillColor('#fff').fontSize(9).font('Helvetica').text('Attendance Management System', 50, doc.page.height - 32, { align: 'center' });
    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
