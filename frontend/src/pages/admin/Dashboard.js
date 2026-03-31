import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalStudents: 0, totalTeachers: 0, totalAdmins: 1 });
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/users/stats'),
      API.get('/classes'),
    ]).then(([s, c]) => {
      setStats(s.data.stats);
      setClasses(c.data.classes);
    }).finally(() => setLoading(false));
  }, []);

  const pieData = [
    { name: 'Students', value: stats.totalStudents, color: '#10b981' },
    { name: 'Teachers', value: stats.totalTeachers, color: '#6366f1' },
    { name: 'Admins', value: stats.totalAdmins, color: '#ef4444' },
  ].filter(d => d.value > 0);

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left">
          <h2>Admin Dashboard</h2>
          <p>Welcome back! Here's your system overview.</p>
        </div>
        <div className="topbar-right">
          <Link to="/admin/students" className="btn btn-primary btn-sm">+ Add Student</Link>
          <Link to="/admin/teachers" className="btn btn-outline btn-sm">+ Add Teacher</Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1z" /></svg></div>
          <div className="stat-label">Total Students</div>
          <div className="stat-value" style={{ color: '#60a5fa' }}>{stats.totalStudents}</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg></div>
          <div className="stat-label">Total Teachers</div>
          <div className="stat-value" style={{ color: '#a78bfa' }}>{stats.totalTeachers}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253" /></svg></div>
          <div className="stat-label">Active Classes</div>
          <div className="stat-value" style={{ color: '#34d399' }}>{classes.length}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-icon"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg></div>
          <div className="stat-label">System Users</div>
          <div className="stat-value" style={{ color: '#fbbf24' }}>{stats.totalStudents + stats.totalTeachers + stats.totalAdmins}</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: '1rem' }}>User Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-muted">No data yet</p>}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: '1rem' }}>Recent Classes</h3>
          {classes.slice(0, 5).map(cls => (
            <div key={cls.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{cls.name}</div>
                <div className="text-muted">{cls.subject} · {cls.teacher?.name || 'No teacher'}</div>
              </div>
              <span className="badge badge-blue">Active</span>
            </div>
          ))}
          {classes.length === 0 && <p className="text-muted">No classes created yet</p>}
          <Link to="/admin/classes" style={{ display: 'block', marginTop: 14, color: 'var(--primary-light)', fontSize: '0.85rem' }}>View all classes →</Link>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: '1rem' }}>Quick Actions</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
          {[
            { label: 'Add Teacher', to: '/admin/teachers', color: '#6366f1', emoji: '👨‍🏫' },
            { label: 'Add Student', to: '/admin/students', color: '#10b981', emoji: '👨‍🎓' },
            { label: 'Create Class', to: '/admin/classes', color: '#0ea5e9', emoji: '📚' },
            { label: 'View Reports', to: '/admin/reports', color: '#f59e0b', emoji: '📊' },
          ].map(a => (
            <Link key={a.to} to={a.to} style={{ textDecoration: 'none' }}>
              <div style={{ background: `${a.color}15`, border: `1px solid ${a.color}30`, borderRadius: 12, padding: '18px 16px', textAlign: 'center', cursor: 'pointer', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{a.emoji}</div>
                <div style={{ color: a.color, fontWeight: 700, fontSize: '0.88rem' }}>{a.label}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
