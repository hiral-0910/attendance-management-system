// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import API from '../../utils/api';
// import { useAuth } from '../../context/AuthContext';

// const TeacherDashboard = () => {
//   const { user } = useAuth();
//   const [classes, setClasses] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     API.get('/classes').then(r => setClasses(r.data.classes)).finally(() => setLoading(false));
//   }, []);

//   return (
//     <div>
//       <div className="topbar">
//         <div className="topbar-left">
//           <h2>Teacher Dashboard</h2>
//           <p>Welcome, {user?.name}! Manage your classes and attendance.</p>
//         </div>
//       </div>

//       <div className="stats-grid">
//         <div className="stat-card blue">
//           <div className="stat-label">My Classes</div>
//           <div className="stat-value" style={{ color:'#60a5fa' }}>{classes.length}</div>
//         </div>
//         <div className="stat-card green">
//           <div className="stat-label">Today's Date</div>
//           <div style={{ fontSize:'1.1rem', fontWeight:700, color:'#34d399', marginTop:8 }}>{new Date().toLocaleDateString('en-IN',{dateStyle:'medium'})}</div>
//         </div>
//       </div>

//       <div className="card">
//         <h3 style={{ marginBottom:20, fontSize:'1rem' }}>My Classes</h3>
//         {loading ? <div className="loading-center"><div className="spinner"></div></div> : (
//           <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:16 }}>
//             {classes.map(cls => (
//               <div key={cls.id} style={{ background:'var(--bg-light)', border:'1px solid var(--border)', borderRadius:12, padding:18 }}>
//                 <div style={{ width:40, height:40, background:'linear-gradient(135deg, #6366f1, #0ea5e9)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, marginBottom:12 }}>📚</div>
//                 <h4 style={{ marginBottom:4 }}>{cls.name}</h4>
//                 <p className="text-muted text-sm" style={{ marginBottom:12 }}>{cls.subject}</p>
//                 {cls.schedule && <p className="text-muted text-sm">🕐 {cls.schedule}</p>}
//                 {cls.room && <p className="text-muted text-sm">📍 {cls.room}</p>}
//                 <div style={{ display:'flex', gap:8, marginTop:14 }}>
//                   <Link to={`/teacher/attendance?classId=${cls.id}`} className="btn btn-primary btn-sm" style={{ flex:1, justifyContent:'center' }}>Mark Attendance</Link>
//                   <Link to={`/teacher/reports?classId=${cls.id}`} className="btn btn-outline btn-sm">PDF</Link>
//                 </div>
//               </div>
//             ))}
//             {classes.length === 0 && <p className="text-muted">No classes assigned yet</p>}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default TeacherDashboard;



import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

// ─── Helper: get class status ─────────────────────────────────────────────────
const getClassStatus = (cls) => {
  if (!cls.classDate || !cls.startTime) return 'active';
  const now     = new Date();
  const startAt = new Date(`${cls.classDate}T${cls.startTime}`);
  const lockAt  = new Date(startAt.getTime() + 2 * 24 * 60 * 60 * 1000);
  if (now < startAt)  return 'upcoming';
  if (now >= lockAt)  return 'locked';
  return 'active';
};

const formatDate = (dateStr) => {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short'
  });
};

const formatTime = (timeStr) => {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':');
  const d = new Date();
  d.setHours(Number(h), Number(m));
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

// ─── Teacher Dashboard ────────────────────────────────────────────────────────
const TeacherDashboard = () => {
  const { user } = useAuth();
  const [classes, setClasses]   = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    API.get('/classes').then(r => setClasses(r.data.classes)).finally(() => setLoading(false));
  }, []);

  // Count by status
  const activeCount   = classes.filter(c => getClassStatus(c) === 'active').length;
  const upcomingCount = classes.filter(c => getClassStatus(c) === 'upcoming').length;
  const lockedCount   = classes.filter(c => getClassStatus(c) === 'locked').length;

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left">
          <h2>Teacher Dashboard</h2>
          <p>Welcome, {user?.name}! Manage your classes and attendance.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-label">My Classes</div>
          <div className="stat-value" style={{ color: '#60a5fa' }}>{classes.length}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Active Now</div>
          <div className="stat-value" style={{ color: '#34d399' }}>{activeCount}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Upcoming</div>
          <div className="stat-value" style={{ color: '#fbbf24' }}>{upcomingCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Today's Date</div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#34d399', marginTop: 8 }}>
            {new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' })}
          </div>
        </div>
      </div>

      {/* Class Cards */}
      <div className="card">
        <h3 style={{ marginBottom: 20, fontSize: '1rem' }}>My Classes</h3>
        {loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 16 }}>
            {classes.map(cls => {
              const status     = getClassStatus(cls);
              const isLocked   = status === 'locked';
              const isUpcoming = status === 'upcoming';

              // Status badge styles
              const badgeStyle = {
                upcoming: { bg: '#fef9c3', color: '#854d0e', label: '⏳ Upcoming' },
                active:   { bg: '#dcfce7', color: '#166534', label: '✅ Active'   },
                locked:   { bg: '#fee2e2', color: '#991b1b', label: '🔒 Locked'  },
              }[status];

              return (
                <div key={cls.id} style={{
                  background: 'var(--bg-light)',
                  border: `1px solid ${isLocked ? '#fca5a5' : isUpcoming ? '#fde68a' : 'var(--border)'}`,
                  borderRadius: 12, padding: 18, position: 'relative',
                  opacity: isLocked ? 0.8 : 1,
                }}>
                  {/* Status badge */}
                  <span style={{
                    position: 'absolute', top: 12, right: 12,
                    background: badgeStyle.bg, color: badgeStyle.color,
                    padding: '2px 10px', borderRadius: 20,
                    fontSize: '0.7rem', fontWeight: 700,
                  }}>
                    {badgeStyle.label}
                  </span>

                  <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 12 }}>📚</div>

                  <h4 style={{ marginBottom: 4 }}>{cls.name}</h4>
                  <p className="text-muted text-sm" style={{ marginBottom: 12 }}>{cls.subject}</p>

                  {/* ✅ Show date + time */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 }}>
                    {cls.classDate && (
                      <p className="text-muted text-sm">📅 {formatDate(cls.classDate)}</p>
                    )}
                    {cls.startTime && (
                      <p className="text-muted text-sm">
                        🕐 {formatTime(cls.startTime)}
                        {cls.endTime && ` — ${formatTime(cls.endTime)}`}
                      </p>
                    )}
                    {!cls.classDate && cls.schedule && (
                      <p className="text-muted text-sm">🕐 {cls.schedule}</p>
                    )}
                    {cls.room && <p className="text-muted text-sm">📍 {cls.room}</p>}
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    {/* ✅ Disable Mark Attendance based on status */}
                    {isLocked ? (
                      <button disabled style={{ flex: 1, padding: '6px', borderRadius: 8, border: '1px solid #fca5a5', background: 'transparent', color: '#991b1b', fontSize: '0.82rem', cursor: 'not-allowed', opacity: 0.7 }}>
                        🔒 Locked
                      </button>
                    ) : isUpcoming ? (
                      <button disabled style={{ flex: 1, padding: '6px', borderRadius: 8, border: '1px solid #fde68a', background: 'transparent', color: '#854d0e', fontSize: '0.82rem', cursor: 'not-allowed', opacity: 0.7 }}>
                        ⏳ Not Started
                      </button>
                    ) : (
                      <Link to={`/teacher/attendance?classId=${cls.id}`} className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                        Mark Attendance
                      </Link>
                    )}
                    <Link to={`/teacher/reports?classId=${cls.id}`} className="btn btn-outline btn-sm">PDF</Link>
                  </div>
                </div>
              );
            })}
            {classes.length === 0 && <p className="text-muted">No classes assigned yet</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;