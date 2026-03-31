import React, { useState, useEffect } from 'react';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/attendance/my').then(r => setStats(r.data.stats)).finally(() => setLoading(false));
  }, []);

  const pctColor = (p) => p >= 75 ? '#10b981' : p >= 50 ? '#f59e0b' : '#ef4444';

  const pieData = stats ? [
    { name: 'Present', value: stats.present, color: '#10b981' },
    { name: 'Absent', value: stats.absent, color: '#ef4444' },
    { name: 'Late', value: stats.late, color: '#f59e0b' },
    { name: 'Excused', value: stats.excused, color: '#8b5cf6' },
  ].filter(d => d.value > 0) : [];

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left">
          <h2>My Dashboard</h2>
          <p>Welcome, {user?.name}! Track your attendance here.</p>
        </div>
      </div>

      {loading ? <div className="loading-center"><div className="spinner"></div></div> : stats && (
        <>
          <div className="stats-grid">
            <div className="stat-card blue">
              <div className="stat-label">Total Classes</div>
              <div className="stat-value" style={{ color:'#60a5fa' }}>{stats.total}</div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Present</div>
              <div className="stat-value" style={{ color:'#34d399' }}>{stats.present}</div>
            </div>
            <div className="stat-card red">
              <div className="stat-label">Absent</div>
              <div className="stat-value" style={{ color:'#f87171' }}>{stats.absent}</div>
            </div>
            <div className="stat-card amber">
              <div className="stat-label">Attendance Rate</div>
              <div className="stat-value" style={{ color: pctColor(stats.percentage) }}>{stats.percentage}%</div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 style={{ marginBottom:20, fontSize:'1rem' }}>Attendance Breakdown</h3>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background:'#1a1a2e', border:'1px solid rgba(255,255,255,0.08)', borderRadius:8 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-muted">No attendance data yet</p>}
            </div>

            <div className="card">
              <h3 style={{ marginBottom:16, fontSize:'1rem' }}>Status Overview</h3>
              {[
                { label: 'Present', value: stats.present, color: '#10b981' },
                { label: 'Absent', value: stats.absent, color: '#ef4444' },
                { label: 'Late', value: stats.late, color: '#f59e0b' },
                { label: 'Excused', value: stats.excused, color: '#8b5cf6' },
              ].map(item => (
                <div key={item.label} style={{ marginBottom:14 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                    <span style={{ fontSize:'0.88rem', fontWeight:600 }}>{item.label}</span>
                    <span style={{ color:item.color, fontWeight:700 }}>{item.value} / {stats.total}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width:`${stats.total > 0 ? (item.value/stats.total)*100 : 0}%`, background:item.color }}></div>
                  </div>
                </div>
              ))}

              <div style={{ marginTop:20, padding:'14px', background:'var(--bg-light)', borderRadius:10, border:`1px solid ${pctColor(stats.percentage)}40` }}>
                <div style={{ fontSize:'0.85rem', color:'var(--text-muted)', marginBottom:4 }}>Overall Attendance</div>
                <div style={{ fontSize:'1.8rem', fontWeight:800, color:pctColor(stats.percentage) }}>{stats.percentage}%</div>
                <div style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginTop:4 }}>
                  {stats.percentage >= 75 ? '✅ Good standing' : stats.percentage >= 50 ? '⚠️ Needs improvement' : '❌ Low attendance — action required'}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
