// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import API from '../../utils/api';

// // ─── Helper: get class status based on date + time ───────────────────────────
// const getClassStatus = (cls) => {
//   if (!cls.classDate || !cls.startTime) return 'active'; // old classes — always allow

//   const now       = new Date();
//   const startAt   = new Date(`${cls.classDate}T${cls.startTime}`);
//   const endAt     = cls.endTime ? new Date(`${cls.classDate}T${cls.endTime}`) : null;
//   const lockAt    = new Date(startAt.getTime() + 2 * 24 * 60 * 60 * 1000); // +2 days

//   if (now < startAt)  return 'upcoming';   // before class start
//   if (now >= lockAt)  return 'locked';     // after 2 days — locked
//   return 'active';                         // between start and +2 days
// };

// // ─── Helper: format date nicely ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return null;
//   return new Date(dateStr).toLocaleDateString('en-IN', {
//     weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
//   });
// };

// // ─── Helper: format time nicely ──────────────────────────────────────────────
// const formatTime = (timeStr) => {
//   if (!timeStr) return null;
//   const [h, m] = timeStr.split(':');
//   const d = new Date();
//   d.setHours(Number(h), Number(m));
//   return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
// };

// // ─── Status Badge ─────────────────────────────────────────────────────────────
// const StatusBadge = ({ status }) => {
//   const styles = {
//     upcoming: { bg: '#fef9c3', color: '#854d0e', label: '⏳ Upcoming'  },
//     active:   { bg: '#dcfce7', color: '#166534', label: '✅ Active'    },
//     locked:   { bg: '#fee2e2', color: '#991b1b', label: '🔒 Locked'   },
//   };
//   const s = styles[status] || styles.active;
//   return (
//     <span style={{
//       background: s.bg, color: s.color,
//       padding: '3px 10px', borderRadius: 20,
//       fontSize: '0.72rem', fontWeight: 700,
//     }}>
//       {s.label}
//     </span>
//   );
// };

// // ─── Countdown to class start ─────────────────────────────────────────────────
// const Countdown = ({ cls }) => {
//   const [timeLeft, setTimeLeft] = useState('');

//   useEffect(() => {
//     if (!cls.classDate || !cls.startTime) return;
//     const startAt = new Date(`${cls.classDate}T${cls.startTime}`);

//     const tick = () => {
//       const diff = startAt - new Date();
//       if (diff <= 0) { setTimeLeft(''); return; }
//       const h = Math.floor(diff / 3600000);
//       const m = Math.floor((diff % 3600000) / 60000);
//       const s = Math.floor((diff % 60000) / 1000);
//       setTimeLeft(`${h}h ${m}m ${s}s`);
//     };

//     tick();
//     const interval = setInterval(tick, 1000);
//     return () => clearInterval(interval);
//   }, [cls.classDate, cls.startTime]);

//   if (!timeLeft) return null;
//   return (
//     <div style={{ fontSize: '0.72rem', color: '#854d0e', background: '#fef9c3', padding: '4px 10px', borderRadius: 8, marginTop: 6 }}>
//       ⏱ Starts in {timeLeft}
//     </div>
//   );
// };

// // ─── Teacher Classes Page ─────────────────────────────────────────────────────
// const TeacherClasses = () => {
//   const [classes, setClasses] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     API.get('/classes').then(r => setClasses(r.data.classes)).finally(() => setLoading(false));
//   }, []);

//   // Group classes by date
//   const grouped = classes.reduce((acc, cls) => {
//     const key = cls.classDate || 'No Date';
//     if (!acc[key]) acc[key] = [];
//     acc[key].push(cls);
//     return acc;
//   }, {});

//   const sortedDates = Object.keys(grouped).sort((a, b) => {
//     if (a === 'No Date') return 1;
//     if (b === 'No Date') return -1;
//     return new Date(b) - new Date(a);
//   });

//   return (
//     <div>
//       <div className="topbar">
//         <div className="topbar-left"><h2>My Classes</h2><p>Classes assigned to you</p></div>
//       </div>

//       {loading ? <div className="loading-center"><div className="spinner" /></div> : (
//         <>
//           {sortedDates.map(date => (
//             <div key={date} style={{ marginBottom: 28 }}>
//               {/* ✅ Date group header */}
//               <div style={{
//                 display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14,
//               }}>
//                 <div style={{
//                   background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
//                   color: '#fff', padding: '4px 16px', borderRadius: 20,
//                   fontSize: '0.82rem', fontWeight: 700,
//                 }}>
//                   {date === 'No Date' ? 'No Date Set' : formatDate(date)}
//                 </div>
//                 <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
//                 <span className="text-muted text-sm">{grouped[date].length} class{grouped[date].length !== 1 ? 'es' : ''}</span>
//               </div>

//               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 16 }}>
//                 {grouped[date].map(cls => {
//                   const status = getClassStatus(cls);
//                   const isLocked   = status === 'locked';
//                   const isUpcoming = status === 'upcoming';

//                   return (
//                     <div key={cls.id} className="card" style={{ opacity: isLocked ? 0.75 : 1, position: 'relative' }}>

//                       {/* Status badge top right */}
//                       <div style={{ position: 'absolute', top: 14, right: 14 }}>
//                         <StatusBadge status={status} />
//                       </div>

//                       <div style={{ width: 46, height: 46, background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 14 }}>📚</div>

//                       <h3 style={{ marginBottom: 4 }}>{cls.name}</h3>
//                       <p className="text-muted text-sm" style={{ marginBottom: 14 }}>{cls.subject}</p>
//                       {cls.description && <p className="text-muted text-sm" style={{ marginBottom: 14 }}>{cls.description}</p>}

//                       <div className="divider" />

//                       <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16, marginTop: 12 }}>
//                         {/* ✅ Show classDate */}
//                         {cls.classDate && (
//                           <div className="text-sm">📅 {formatDate(cls.classDate)}</div>
//                         )}
//                         {/* ✅ Show startTime — endTime */}
//                         {cls.startTime && (
//                           <div className="text-sm">
//                             🕐 {formatTime(cls.startTime)}
//                             {cls.endTime && ` — ${formatTime(cls.endTime)}`}
//                           </div>
//                         )}
//                         {/* Old schedule string fallback */}
//                         {!cls.classDate && cls.schedule && (
//                           <div className="text-sm">🕐 {cls.schedule}</div>
//                         )}
//                         {cls.room && <div className="text-sm">📍 {cls.room}</div>}
//                         {cls.department && <div className="text-sm">🏢 {cls.department}</div>}
//                       </div>

//                       {/* ✅ Countdown for upcoming classes */}
//                       {isUpcoming && <Countdown cls={cls} />}

//                       {/* ✅ Lock message */}
//                       {isLocked && (
//                         <div style={{ fontSize: '0.75rem', color: '#991b1b', background: '#fee2e2', padding: '6px 10px', borderRadius: 8, marginBottom: 10 }}>
//                           🔒 Attendance locked — editing period has ended
//                         </div>
//                       )}

//                       <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
//                         {/* ✅ Mark Attendance disabled if upcoming or locked */}
//                         {isLocked ? (
//                           <button className="btn btn-sm" disabled style={{ flex: 1, justifyContent: 'center', opacity: 0.5, cursor: 'not-allowed' }}>
//                             🔒 Locked
//                           </button>
//                         ) : isUpcoming ? (
//                           <button className="btn btn-sm" disabled style={{ flex: 1, justifyContent: 'center', opacity: 0.5, cursor: 'not-allowed' }}>
//                             ⏳ Not Started
//                           </button>
//                         ) : (
//                           <Link to={`/teacher/attendance?classId=${cls.id}`} className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
//                             Mark Attendance
//                           </Link>
//                         )}
//                         <Link to={`/teacher/reports?classId=${cls.id}`} className="btn btn-outline btn-sm">Reports</Link>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           ))}

//           {classes.length === 0 && (
//             <div className="empty-state">
//               <h3>No Classes Assigned</h3>
//               <p>Contact admin to get classes assigned</p>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// };

// export default TeacherClasses;





import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/api';

// ─── Helper: get class status ────────────────────────────────────────────────
const getClassStatus = (cls) => {
  if (!cls.classDate || !cls.startTime) return 'active';

  const now     = new Date();
  const startAt = new Date(`${cls.classDate}T${cls.startTime}`);
  const lockAt  = new Date(startAt.getTime() + 2 * 24 * 60 * 60 * 1000);

  if (now < startAt) return 'upcoming';
  if (now >= lockAt) return 'locked';
  return 'active';
};

// ─── Format Date ─────────────────────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });
};

// ─── Format Time ─────────────────────────────────────────────────────────────
const formatTime = (timeStr) => {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':');
  const d = new Date();
  d.setHours(Number(h), Number(m));
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    upcoming: { bg: '#fef9c3', color: '#854d0e', label: '⏳ Upcoming' },
    active:   { bg: '#dcfce7', color: '#166534', label: '✅ Active' },
    locked:   { bg: '#fee2e2', color: '#991b1b', label: '🔒 Locked' },
  };

  const s = styles[status] || styles.active;

  return (
    <span style={{
      background: s.bg,
      color: s.color,
      padding: '2px 8px',
      borderRadius: 20,
      fontSize: '0.7rem',
      fontWeight: 700
    }}>
      {s.label}
    </span>
  );
};

// ─── Main Page ───────────────────────────────────────────────────────────────
const TeacherClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/classes')
      .then(r => setClasses(r.data.classes))
      .finally(() => setLoading(false));
  }, []);

  // Group by date
  const grouped = classes.reduce((acc, cls) => {
    const key = cls.classDate || 'No Date';
    if (!acc[key]) acc[key] = [];
    acc[key].push(cls);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort((a, b) => {
    if (a === 'No Date') return 1;
    if (b === 'No Date') return -1;
    return new Date(b) - new Date(a);
  });

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left">
          <h2>My Classes</h2>
          <p>Classes assigned to you</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
        </div>
      ) : (
        <>
          {sortedDates.map(date => (
            <div key={date} style={{ marginBottom: 24 }}>

              {/* Date Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                marginBottom: 10
              }}>
                <div style={{
                  background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
                  color: '#fff',
                  padding: '3px 14px',
                  borderRadius: 20,
                  fontSize: '0.8rem',
                  fontWeight: 700
                }}>
                  {date === 'No Date' ? 'No Date Set' : formatDate(date)}
                </div>

                <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />

                <span className="text-muted text-sm">
                  {grouped[date].length} class{grouped[date].length !== 1 ? 'es' : ''}
                </span>
              </div>

              {/* ✅ Compact Table */}
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table" style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th>Class</th>
                      <th>Time</th>
                      <th>Room</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {grouped[date].map(cls => {
                      const status = getClassStatus(cls);
                      const isLocked = status === 'locked';
                      const isUpcoming = status === 'upcoming';

                      return (
                        <tr key={cls.id} style={{ opacity: isLocked ? 0.6 : 1 }}>

                          {/* Class */}
                          <td>
                            <div style={{ fontWeight: 600 }}>{cls.name}</div>
                            <div className="text-muted text-sm">{cls.subject}</div>
                          </td>

                          {/* Time */}
                          <td>
                            {cls.startTime ? (
                              <div className="text-sm">
                                🕐 {formatTime(cls.startTime)}
                                {cls.endTime && (
                                  <>
                                    <br />
                                    <span className="text-muted">
                                      {formatTime(cls.endTime)}
                                    </span>
                                  </>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted">—</span>
                            )}
                          </td>

                          {/* Room */}
                          <td>
                            {cls.room || <span className="text-muted">—</span>}
                          </td>

                          {/* Status */}
                          <td>
                            <StatusBadge status={status} />
                          </td>

                          {/* Actions */}
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              {isLocked ? (
                                <button className="btn btn-sm" disabled>🔒</button>
                              ) : isUpcoming ? (
                                <button className="btn btn-sm" disabled>⏳</button>
                              ) : (
                                <Link
                                  to={`/teacher/attendance?classId=${cls.id}`}
                                  className="btn btn-primary btn-sm"
                                >
                                  Mark
                                </Link>
                              )}

                              <Link
                                to={`/teacher/reports?classId=${cls.id}`}
                                className="btn btn-outline btn-sm"
                              >
                                Report
                              </Link>
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {classes.length === 0 && (
            <div className="empty-state">
              <h3>No Classes Assigned</h3>
              <p>Contact admin to get classes assigned</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TeacherClasses;