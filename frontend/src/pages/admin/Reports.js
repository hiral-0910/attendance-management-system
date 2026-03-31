import React, { useState, useEffect } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';

const AdminReports = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [filter, setFilter] = useState({ classId: '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([API.get('/users?role=student'), API.get('/classes')])
      .then(([s, c]) => { setStudents(s.data.users); setClasses(c.data.classes); });
  }, []);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(filter).filter(([,v]) => v)));
      const { data } = await API.get(`/attendance/summary?${q}`);
      setSummary(data.summary);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchSummary(); }, []);

  const downloadStudentPDF = async (studentId, studentName) => {
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(filter).filter(([,v]) => v)));
      const res = await API.get(`/pdf/student/${studentId}?${q}`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url;
      a.download = `attendance_${studentName.replace(/\s+/g,'_')}.pdf`;
      a.click(); URL.revokeObjectURL(url);
      toast.success('PDF downloaded!');
    } catch { toast.error('Failed to generate PDF'); }
  };

  const downloadClassPDF = async (classId, className) => {
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(filter).filter(([,v]) => v)));
      const res = await API.get(`/pdf/class/${classId}?${q}`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url;
      a.download = `class_${className.replace(/\s+/g,'_')}_attendance.pdf`;
      a.click(); URL.revokeObjectURL(url);
      toast.success('PDF downloaded!');
    } catch { toast.error('Failed to generate PDF'); }
  };

  const pctColor = (p) => p >= 75 ? '#10b981' : p >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left"><h2>Reports & Analytics</h2><p>Download PDF attendance reports</p></div>
      </div>

      <div className="card" style={{ marginBottom:20 }}>
        <h3 style={{ marginBottom:16, fontSize:'1rem' }}>Filter Reports</h3>
        <div className="filters-row">
          <div style={{ flex:1 }}>
            <label className="form-label">Class</label>
            <select className="form-input" value={filter.classId} onChange={e => setFilter({...filter, classId:e.target.value})}>
              <option value="">All Classes</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Start Date</label>
            <input type="date" className="form-input" value={filter.startDate} onChange={e => setFilter({...filter, startDate:e.target.value})} />
          </div>
          <div>
            <label className="form-label">End Date</label>
            <input type="date" className="form-input" value={filter.endDate} onChange={e => setFilter({...filter, endDate:e.target.value})} />
          </div>
          <div style={{ display:'flex', alignItems:'flex-end' }}>
            <button className="btn btn-primary" onClick={fetchSummary}>Apply</button>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom:20 }}>
        <div className="card">
          <h3 style={{ marginBottom:16, fontSize:'1rem' }}>📄 Download by Student</h3>
          <div style={{ maxHeight:300, overflowY:'auto' }}>
            {students.map(s => (
              <div key={s.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{s.name}</div>
                  <div className="text-muted text-sm">{s.studentId || 'No ID'} · {s.department || 'N/A'}</div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => downloadStudentPDF(s.id, s.name)}>
                  ⬇ PDF
                </button>
              </div>
            ))}
            {students.length === 0 && <p className="text-muted">No students found</p>}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom:16, fontSize:'1rem' }}>📄 Download by Class</h3>
          <div style={{ maxHeight:300, overflowY:'auto' }}>
            {classes.map(c => (
              <div key={c.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{c.name}</div>
                  <div className="text-muted text-sm">{c.subject} · {c.teacher?.name || 'N/A'}</div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => downloadClassPDF(c.id, c.name)}>
                  ⬇ PDF
                </button>
              </div>
            ))}
            {classes.length === 0 && <p className="text-muted">No classes found</p>}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom:16, fontSize:'1rem' }}>Attendance Summary</h3>
        {loading ? <div className="loading-center"><div className="spinner"></div></div> : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>Student</th><th>Dept</th><th>Total</th><th>Present</th><th>Absent</th><th>Late</th><th>Excused</th><th>Rate</th><th>PDF</th></tr>
              </thead>
              <tbody>
                {summary.map((s, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight:600 }}>{s.student?.name}</td>
                    <td className="text-muted">{s.student?.department || '-'}</td>
                    <td>{s.total}</td>
                    <td style={{ color:'#34d399' }}>{s.present}</td>
                    <td style={{ color:'#f87171' }}>{s.absent}</td>
                    <td style={{ color:'#fbbf24' }}>{s.late}</td>
                    <td style={{ color:'#a78bfa' }}>{s.excused}</td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div className="progress-bar" style={{ width:60 }}>
                          <div className="progress-fill" style={{ width:`${s.percentage}%`, background: pctColor(s.percentage) }}></div>
                        </div>
                        <span style={{ color: pctColor(s.percentage), fontWeight:700, fontSize:'0.85rem' }}>{s.percentage}%</span>
                      </div>
                    </td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => downloadStudentPDF(s.student?.id, s.student?.name)}>⬇</button>
                    </td>
                  </tr>
                ))}
                {summary.length === 0 && <tr><td colSpan={9}><div className="empty-state"><h3>No Data</h3><p>No attendance records available</p></div></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReports;
