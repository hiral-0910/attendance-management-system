import React, { useState, useEffect } from 'react';
import API from '../../utils/api';

const StudentAttendance = () => {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [classes, setClasses] = useState([]);
  const [filter, setFilter] = useState({ classId: '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/classes/my').then(r => setClasses(r.data.classes));
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams(Object.fromEntries(Object.entries(filter).filter(([,v]) => v)));
    API.get(`/attendance/my?${q}`)
      .then(r => { setRecords(r.data.records); setStats(r.data.stats); })
      .finally(() => setLoading(false));
  }, [filter]);

  const statusColor = { present: 'badge-success', absent: 'badge-danger', late: 'badge-warning', excused: 'badge-purple' };

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left"><h2>My Attendance</h2><p>View your complete attendance history</p></div>
      </div>

      {stats && (
        <div className="stats-grid" style={{ marginBottom:20 }}>
          {[
            { label:'Total', value:stats.total, color:'#60a5fa' },
            { label:'Present', value:stats.present, color:'#34d399' },
            { label:'Absent', value:stats.absent, color:'#f87171' },
            { label:'Late', value:stats.late, color:'#fbbf24' },
            { label:'Rate', value:`${stats.percentage}%`, color: stats.percentage >= 75 ? '#34d399' : stats.percentage >= 50 ? '#fbbf24' : '#f87171' },
          ].map(s => (
            <div key={s.label} className="card" style={{ textAlign:'center', padding:16 }}>
              <div style={{ fontSize:'1.8rem', fontWeight:800, color:s.color }}>{s.value}</div>
              <div className="text-muted text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginBottom:16 }}>
        <div className="filters-row">
          <div style={{ flex:1 }}>
            <select className="form-input" value={filter.classId} onChange={e => setFilter({...filter, classId:e.target.value})}>
              <option value="">All Classes</option>
              {classes.map(c => c && <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <input type="date" className="form-input" value={filter.startDate} onChange={e => setFilter({...filter, startDate:e.target.value})} />
          <input type="date" className="form-input" value={filter.endDate} onChange={e => setFilter({...filter, endDate:e.target.value})} />
          <button className="btn btn-outline btn-sm" onClick={() => setFilter({ classId:'', startDate:'', endDate:'' })}>Clear</button>
        </div>
      </div>

      {loading ? <div className="loading-center"><div className="spinner"></div></div> : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead><tr><th>#</th><th>Date</th><th>Class</th><th>Subject</th><th>Status</th><th>Teacher</th><th>Remarks</th></tr></thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-muted">{i+1}</td>
                    <td style={{ fontWeight:600 }}>{r.date}</td>
                    <td>{r.class?.name}</td>
                    <td className="text-muted">{r.class?.subject}</td>
                    <td><span className={`badge ${statusColor[r.status]}`}>{r.status}</span></td>
                    <td className="text-muted">{r.teacher?.name}</td>
                    <td className="text-muted">{r.remarks || '-'}</td>
                  </tr>
                ))}
                {records.length === 0 && <tr><td colSpan={7}><div className="empty-state"><h3>No Records</h3><p>No attendance records found</p></div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAttendance;
