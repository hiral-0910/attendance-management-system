const nodemailer = require('nodemailer');

// ─── Transporter ──────────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,   // your gmail address
    pass: process.env.GMAIL_PASS,   // your gmail app password (not your login password)
  },
});

// ─── Send Absent Notification ─────────────────────────────────────────────────
exports.sendAbsentEmail = async ({ studentName, studentEmail, className, subject, date, teacher }) => {
  try {
    const formattedDate = new Date(date).toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    const mailOptions = {
      from: `"AttendX System" <${process.env.GMAIL_USER}>`,
      to: studentEmail,
      subject: `Attendance Alert: Absent in ${subject} on ${formattedDate}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8" />
          <style>
            body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
            .container { max-width: 560px; margin: 30px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
            .header { background: linear-gradient(135deg, #6366f1, #0ea5e9); padding: 28px 32px; text-align: center; }
            .header h1 { color: #fff; margin: 0; font-size: 22px; letter-spacing: 1px; }
            .header p { color: rgba(255,255,255,0.85); margin: 6px 0 0; font-size: 13px; }
            .body { padding: 28px 32px; }
            .greeting { font-size: 16px; color: #1e1e3a; margin-bottom: 16px; }
            .alert-box { background: #fee2e2; border-left: 4px solid #ef4444; border-radius: 8px; padding: 14px 18px; margin-bottom: 20px; }
            .alert-box p { margin: 0; color: #991b1b; font-size: 14px; font-weight: 600; }
            .details { background: #f8fafc; border-radius: 8px; padding: 16px 18px; margin-bottom: 20px; }
            .details table { width: 100%; border-collapse: collapse; }
            .details td { padding: 7px 0; font-size: 14px; color: #374151; }
            .details td:first-child { color: #6b7280; font-weight: 600; width: 110px; }
            .note { font-size: 13px; color: #6b7280; line-height: 1.6; margin-bottom: 20px; }
            .footer { background: #f8fafc; padding: 16px 32px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎓 AttendX</h1>
              <p>Attendance Management System</p>
            </div>
            <div class="body">
              <p class="greeting">Dear <strong>${studentName}</strong>,</p>
              <div class="alert-box">
                <p>⚠️ You were marked <strong>ABSENT</strong> in today's lecture.</p>
              </div>
              <div class="details">
                <table>
                  <tr><td>Class</td><td>${className}</td></tr>
                  <tr><td>Subject</td><td>${subject}</td></tr>
                  <tr><td>Date</td><td>${formattedDate}</td></tr>
                  <tr><td>Teacher</td><td>${teacher}</td></tr>
                </table>
              </div>
              <p class="note">
                If you believe this is a mistake, please contact your teacher or apply for leave through the AttendX portal.
                Regular attendance is important for your academic progress.
              </p>
            </div>
            <div class="footer">
              This is an automated message from AttendX · Please do not reply to this email
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Absent email sent to ${studentEmail}`);
    return true;
  } catch (err) {
    console.error(`❌ Failed to send absent email to ${studentEmail}:`, err.message);
    return false; // Don't crash attendance marking if email fails
  }
};