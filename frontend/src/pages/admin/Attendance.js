import React, { useState, useEffect } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';

const AdminAttendance = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { API.get('/classes').then(r => setClasses(r.data.classes)); }, []);

  useEffect(() => {
    if (selectedClass && date) {
      setLoading(true);
      API.get(`/attendance/class/${selectedClass}?date=${date}`)
        .then(r => setRecords(r.data.records))
        .finally(() => setLoading(false));
    }
  }, [selectedClass, date]);

  const statusColor = { present: 'badge-success', absent: 'badge-danger', late: 'badge-warning', excused: 'badge-purple' };

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left"><h2>Attendance Overview</h2><p>View attendance records across all classes</p></div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filters-row">
          <div className="form-group" style={{ margin:0, flex:1 }}>
            <label className="form-label">Select Class</label>
            <select className="form-input" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              <option value="">-- Choose Class --</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name} — {c.subject}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ margin:0 }}>
            <label className="form-label">Date</label>
            <input type="date" className="form-input" value={date} onChange={e => setDate(e.target.value)} />
          </div>
        </div>
      </div>

      {loading ? <div className="loading-center"><div className="spinner"></div></div> : selectedClass ? (
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <h3 style={{ fontSize:'1rem' }}>Records for {date}</h3>
            <div style={{ display:'flex', gap:12 }}>
              {['present','absent','late','excused'].map(s => (
                <span key={s}><span className={`badge badge-${s==='present'?'success':s==='absent'?'danger':s==='late'?'warning':'purple'}`}>{s}</span>
                <span className="text-muted text-sm" style={{ marginLeft:4 }}>: {records.filter(r=>r.status===s).length}</span></span>
              ))}
            </div>
          </div>
          <div className="table-container">
            <table className="table">
              <thead><tr><th>#</th><th>Student</th><th>Student ID</th><th>Status</th><th>Marked By</th><th>Remarks</th></tr></thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-muted">{i+1}</td>
                    <td style={{ fontWeight:600 }}>{r.student?.name}</td>
                    <td className="text-muted">{r.student?.studentId || '-'}</td>
                    <td><span className={`badge ${statusColor[r.status]}`}>{r.status}</span></td>
                    <td className="text-muted">{r.teacher?.name}</td>
                    <td className="text-muted">{r.remarks || '-'}</td>
                  </tr>
                ))}
                {records.length === 0 && <tr><td colSpan={6}><div className="empty-state"><h3>No Records</h3><p>No attendance marked for this date</p></div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state card">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
          <h3>Select a Class</h3><p>Choose a class and date to view attendance</p>
        </div>
      )}
    </div>
  );
};

export default AdminAttendance;
