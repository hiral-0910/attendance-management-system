import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../../utils/api';
import toast from 'react-hot-toast';

const TeacherReports = () => {
  const [searchParams] = useSearchParams();
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState([]);
  const [filter, setFilter] = useState({ classId: searchParams.get('classId') || '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get('/classes').then(r => setClasses(r.data.classes));
    API.get('/users?role=student').then(r => setStudents(r.data.users));
  }, []);

  const fetchSummary = async () => {
    if (!filter.classId) return;
    setLoading(true);
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(filter).filter(([,v]) => v)));
      const { data } = await API.get(`/attendance/summary?${q}`);
      setSummary(data.summary);
    } finally { setLoading(false); }
  };

  useEffect(() => { if (filter.classId) fetchSummary(); }, [filter.classId]);

  const downloadStudentPDF = async (studentId, studentName) => {
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(filter).filter(([,v]) => v)));
      const res = await API.get(`/pdf/student/${studentId}?${q}`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type:'application/pdf' }));
      const a = document.createElement('a'); a.href = url;
      a.download = `attendance_${studentName.replace(/\s+/g,'_')}.pdf`;
      a.click(); URL.revokeObjectURL(url);
      toast.success('PDF downloaded!');
    } catch { toast.error('Failed to generate PDF'); }
  };

  const downloadClassPDF = async () => {
    const cls = classes.find(c => c.id == filter.classId);
    if (!cls) return;
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(filter).filter(([,v]) => v)));
      const res = await API.get(`/pdf/class/${filter.classId}?${q}`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type:'application/pdf' }));
      const a = document.createElement('a'); a.href = url;
      a.download = `class_${cls.name.replace(/\s+/g,'_')}_report.pdf`;
      a.click(); URL.revokeObjectURL(url);
      toast.success('Class PDF downloaded!');
    } catch { toast.error('Failed'); }
  };

  const pctColor = (p) => p >= 75 ? '#10b981' : p >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left"><h2>Reports & PDF</h2><p>Generate and download attendance reports</p></div>
        {filter.classId && <button className="btn btn-primary" onClick={downloadClassPDF}>⬇ Class Report PDF</button>}
      </div>

      <div className="card" style={{ marginBottom:20 }}>
        <div className="filters-row">
          <div style={{ flex:1 }}>
            <label className="form-label">Class *</label>
            <select className="form-input" value={filter.classId} onChange={e => setFilter({...filter, classId:e.target.value})}>
              <option value="">-- Select Class --</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name} — {c.subject}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">From</label>
            <input type="date" className="form-input" value={filter.startDate} onChange={e => setFilter({...filter, startDate:e.target.value})} />
          </div>
          <div>
            <label className="form-label">To</label>
            <input type="date" className="form-input" value={filter.endDate} onChange={e => setFilter({...filter, endDate:e.target.value})} />
          </div>
          <div style={{ display:'flex', alignItems:'flex-end' }}>
            <button className="btn btn-primary" onClick={fetchSummary}>Generate</button>
          </div>
        </div>
      </div>

      {loading ? <div className="loading-center"><div className="spinner"></div></div> : filter.classId && (
        <div className="card">
          <h3 style={{ marginBottom:16, fontSize:'1rem' }}>Student Attendance Summary</h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>Student</th><th>ID</th><th>Total</th><th>Present</th><th>Absent</th><th>Late</th><th>Rate</th><th>PDF Report</th></tr>
              </thead>
              <tbody>
                {summary.map((s, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight:600 }}>{s.student?.name}</td>
                    <td className="text-muted">{s.student?.studentId || '-'}</td>
                    <td>{s.total}</td>
                    <td style={{ color:'#34d399' }}>{s.present}</td>
                    <td style={{ color:'#f87171' }}>{s.absent}</td>
                    <td style={{ color:'#fbbf24' }}>{s.late}</td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div className="progress-bar" style={{ width:60 }}>
                          <div className="progress-fill" style={{ width:`${s.percentage}%`, background:pctColor(s.percentage) }}></div>
                        </div>
                        <span style={{ color:pctColor(s.percentage), fontWeight:700, fontSize:'0.85rem' }}>{s.percentage}%</span>
                      </div>
                    </td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => downloadStudentPDF(s.student?.id, s.student?.name)}>⬇ PDF</button>
                    </td>
                  </tr>
                ))}
                {summary.length === 0 && <tr><td colSpan={8}><div className="empty-state"><h3>No Data</h3><p>No records for selected filters</p></div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherReports;
