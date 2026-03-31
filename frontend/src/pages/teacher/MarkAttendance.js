
// import React, { useState, useEffect } from 'react';
// import { useSearchParams } from 'react-router-dom';
// import API from '../../utils/api';
// import toast from 'react-hot-toast';

// // ─── Helper: check if attendance is locked (>2 days from class start) ─────────
// const checkLocked = (cls) => {
//   if (!cls?.classDate || !cls?.startTime) return false;
//   const classStart = new Date(`${cls.classDate}T${cls.startTime}`);
//   const diffDays = (new Date() - classStart) / (1000 * 60 * 60 * 24);
//   return diffDays > 2;
// };

// // ─── Helper: check if class has started yet ───────────────────────────────────
// const checkStarted = (cls) => {
//   if (!cls?.classDate || !cls?.startTime) return true;
//   return new Date() >= new Date(`${cls.classDate}T${cls.startTime}`);
// };

// const formatDate = (dateStr) => {
//   if (!dateStr) return null;
//   return new Date(dateStr).toLocaleDateString('en-IN', {
//     weekday: 'long', day: 'numeric', month: 'short', year: 'numeric'
//   });
// };

// const formatTime = (timeStr) => {
//   if (!timeStr) return null;
//   const [h, m] = timeStr.split(':');
//   const d = new Date();
//   d.setHours(Number(h), Number(m));
//   return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
// };

// const statuses = ['present', 'absent', 'late', 'excused'];

// const MarkAttendance = () => {
//   const [searchParams] = useSearchParams();
//   const [classes, setClasses]         = useState([]);
//   const [selectedClass, setSelectedClass] = useState(searchParams.get('classId') || '');
//   const [selectedClassInfo, setSelectedClassInfo] = useState(null); // ✅ full class object
//   const [date, setDate]               = useState(new Date().toISOString().split('T')[0]);
//   const [students, setStudents]       = useState([]);
//   const [attendance, setAttendance]   = useState({});
//   const [existing, setExisting]       = useState({});
//   const [loading, setLoading]         = useState(false);
//   const [saving, setSaving]           = useState(false);

//   // ✅ Derived lock/start state from selected class info
//   const isLocked   = checkLocked(selectedClassInfo);
//   const hasStarted = checkStarted(selectedClassInfo);

//   useEffect(() => {
//     API.get('/classes').then(r => setClasses(r.data.classes));
//   }, []);

//   useEffect(() => {
//     if (!selectedClass) { setSelectedClassInfo(null); return; }
//     setLoading(true);

//     Promise.all([
//       API.get(`/classes/${selectedClass}`),
//       API.get(`/attendance/class/${selectedClass}?date=${date}`)
//     ]).then(([cls, att]) => {
//       const classData = cls.data.class;
//       setSelectedClassInfo(classData); // ✅ store class info for lock check

//       const enrolled = classData.enrollments?.map(e => e.student) || [];
//       setStudents(enrolled);

//       const existMap = {};
//       const attMap   = {};
//       att.data.records.forEach(r => {
//         existMap[r.studentId] = r;
//         attMap[r.studentId]   = r.status;
//       });
//       setExisting(existMap);

//       const initAtt = {};
//       enrolled.forEach(s => { initAtt[s.id] = attMap[s.id] || 'present'; });
//       setAttendance(initAtt);
//     }).finally(() => setLoading(false));
//   }, [selectedClass, date]);

//   const setStatus = (studentId, status) => {
//     if (isLocked || !hasStarted) return; // ✅ block status change if locked/not started
//     setAttendance(prev => ({ ...prev, [studentId]: status }));
//   };

//   const handleSave = async () => {
//     if (isLocked) return toast.error('Attendance is locked for this class');
//     if (!hasStarted) return toast.error('Class has not started yet');
//     if (!selectedClass || students.length === 0) return toast.error('Select a class with students');

//     setSaving(true);
//     try {
//       const attendanceData = students.map(s => ({
//         studentId: s.id,
//         status: attendance[s.id] || 'absent'
//       }));
//       await API.post('/attendance/mark', { classId: selectedClass, date, attendanceData });
//       toast.success('Attendance saved successfully!');
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Error saving');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const stats = students.reduce((acc, s) => {
//     acc[attendance[s.id] || 'absent'] = (acc[attendance[s.id] || 'absent'] || 0) + 1;
//     return acc;
//   }, {});

//   return (
//     <div>
//       <div className="topbar">
//         <div className="topbar-left">
//           <h2>Mark Attendance</h2>
//           <p>Record student attendance for your classes</p>
//         </div>
//         {/* ✅ Hide save button if locked or not started */}
//         {students.length > 0 && !isLocked && hasStarted && (
//           <button className="btn btn-success" onClick={handleSave} disabled={saving}>
//             {saving ? 'Saving...' : '✓ Save Attendance'}
//           </button>
//         )}
//       </div>

//       {/* ✅ LOCKED BANNER */}
//       {isLocked && (
//         <div style={{
//           background: '#fee2e2', border: '1px solid #fca5a5',
//           borderRadius: 12, padding: '14px 20px',
//           marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12,
//         }}>
//           <span style={{ fontSize: 22 }}>🔒</span>
//           <div>
//             <div style={{ fontWeight: 700, color: '#991b1b', marginBottom: 2 }}>
//               Attendance Locked
//             </div>
//             <div style={{ fontSize: '0.85rem', color: '#b91c1c' }}>
//               This class ended more than 2 days ago. Attendance records are view-only and cannot be modified.
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ✅ NOT STARTED BANNER */}
//       {!isLocked && selectedClassInfo && !hasStarted && (
//         <div style={{
//           background: '#fef9c3', border: '1px solid #fde68a',
//           borderRadius: 12, padding: '14px 20px',
//           marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12,
//         }}>
//           <span style={{ fontSize: 22 }}>⏳</span>
//           <div>
//             <div style={{ fontWeight: 700, color: '#854d0e', marginBottom: 2 }}>
//               Class Not Started Yet
//             </div>
//             <div style={{ fontSize: '0.85rem', color: '#92400e' }}>
//               Attendance can be marked from {formatTime(selectedClassInfo.startTime)} on {formatDate(selectedClassInfo.classDate)}.
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Filters */}
//       <div className="card" style={{ marginBottom: 20 }}>
//         <div className="filters-row">
//           <div style={{ flex: 1 }}>
//             <label className="form-label">Select Class</label>
//             <select className="form-input" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
//               <option value="">-- Choose Class --</option>
//               {classes.map(c => (
//                 <option key={c.id} value={c.id}>
//                   {c.name} — {c.subject}
//                   {c.classDate ? ` (${c.classDate})` : ''}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div>
//             <label className="form-label">Date</label>
//             <input
//               type="date"
//               className="form-input"
//               value={date}
//               onChange={e => setDate(e.target.value)}
//               max={new Date().toISOString().split('T')[0]}
//             />
//           </div>
//         </div>

//         {/* ✅ Show class date + time info */}
//         {selectedClassInfo?.classDate && (
//           <div style={{ marginTop: 12, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
//             <span className="text-sm text-muted">
//               📅 {formatDate(selectedClassInfo.classDate)}
//             </span>
//             {selectedClassInfo.startTime && (
//               <span className="text-sm text-muted">
//                 🕐 {formatTime(selectedClassInfo.startTime)}
//                 {selectedClassInfo.endTime && ` — ${formatTime(selectedClassInfo.endTime)}`}
//               </span>
//             )}
//           </div>
//         )}

//         {students.length > 0 && !isLocked && hasStarted && (
//           <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
//             {statuses.map(s => (
//               <span key={s} className={`badge badge-${s === 'present' ? 'success' : s === 'absent' ? 'danger' : s === 'late' ? 'warning' : 'purple'}`}>
//                 {s.charAt(0).toUpperCase() + s.slice(1)}: {stats[s] || 0}
//               </span>
//             ))}
//             <div style={{ marginLeft: 'auto' }}>
//               <button
//                 className="btn btn-outline btn-sm"
//                 onClick={() => { const a = {}; students.forEach(s => a[s.id] = 'present'); setAttendance(a); }}
//               >
//                 All Present
//               </button>
//             </div>
//           </div>
//         )}
//       </div>

//       {loading ? (
//         <div className="loading-center"><div className="spinner" /></div>
//       ) : !selectedClass ? (
//         <div className="empty-state card">
//           <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
//           </svg>
//           <h3>Select a Class</h3>
//           <p>Choose a class above to start marking attendance</p>
//         </div>
//       ) : students.length === 0 ? (
//         <div className="empty-state card">
//           <h3>No Students Enrolled</h3>
//           <p>Ask admin to enroll students in this class</p>
//         </div>
//       ) : (
//         <div className="card">
//           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
//             <h3 style={{ fontSize: '1rem' }}>{students.length} Students</h3>
//             {/* ✅ Show lock/upcoming label inline */}
//             {isLocked && (
//               <span style={{ background: '#fee2e2', color: '#991b1b', padding: '4px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 700 }}>
//                 🔒 View Only
//               </span>
//             )}
//             {!hasStarted && !isLocked && (
//               <span style={{ background: '#fef9c3', color: '#854d0e', padding: '4px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 700 }}>
//                 ⏳ Class Not Started
//               </span>
//             )}
//           </div>

//           <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
//             {students.map((s, i) => (
//               <div key={s.id} style={{
//                 display: 'flex', alignItems: 'center', gap: 14,
//                 padding: '14px 16px',
//                 background: 'var(--bg-light)',
//                 borderRadius: 10,
//                 border: '1px solid var(--border)',
//                 opacity: (isLocked || !hasStarted) ? 0.8 : 1,
//               }}>
//                 <span className="text-muted text-sm" style={{ width: 28, textAlign: 'right' }}>{i + 1}</span>
//                 <div className="avatar" style={{ width: 36, height: 36, fontSize: '0.8rem' }}>
//                   {s.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
//                 </div>
//                 <div style={{ flex: 1 }}>
//                   <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.name}</div>
//                   <div className="text-muted text-sm">{s.studentId || s.email}</div>
//                 </div>
//                 <div style={{ display: 'flex', gap: 6 }}>
//                   {statuses.map(st => (
//                     <button
//                       key={st}
//                       className={`status-btn ${st} ${attendance[s.id] === st ? 'active' : ''}`}
//                       onClick={() => setStatus(s.id, st)}
//                       // ✅ Disable buttons if locked or not started
//                       disabled={isLocked || !hasStarted}
//                       style={{ cursor: (isLocked || !hasStarted) ? 'not-allowed' : 'pointer' }}
//                     >
//                       {st.charAt(0).toUpperCase() + st.slice(1)}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* ✅ Footer save button — hidden if locked or not started */}
//           {!isLocked && hasStarted && (
//             <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
//               <button className="btn btn-success" onClick={handleSave} disabled={saving}>
//                 {saving ? 'Saving...' : '✓ Save All Attendance'}
//               </button>
//             </div>
//           )}

//           {/* ✅ Locked footer message */}
//           {isLocked && (
//             <div style={{ marginTop: 16, textAlign: 'center', color: '#991b1b', fontSize: '0.85rem' }}>
//               🔒 This attendance record is locked and cannot be modified
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// };

// export default MarkAttendance;



import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../../utils/api';
import toast from 'react-hot-toast';

// ✅ Reusable Avatar component
const Avatar = ({ user, size = 36 }) => {
  const initials = user.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??';
  const avatarUrl = user.avatar
    ? `http://localhost:5000${user.avatar.split('?')[0]}?t=${Date.now()}`
    : null;

  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      overflow: 'hidden', flexShrink: 0,
      background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.28, fontWeight: 700, color: '#fff',
    }}>
      {avatarUrl
        ? <img src={avatarUrl} alt={user.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        : initials
      }
    </div>
  );
};

// ─── Helper: check if attendance is locked (>2 days from class start) ─────────
const checkLocked = (cls) => {
  if (!cls?.classDate || !cls?.startTime) return false;
  const classStart = new Date(`${cls.classDate}T${cls.startTime}`);
  const diffDays = (new Date() - classStart) / (1000 * 60 * 60 * 24);
  return diffDays > 2;
};

const checkStarted = (cls) => {
  if (!cls?.classDate || !cls?.startTime) return true;
  return new Date() >= new Date(`${cls.classDate}T${cls.startTime}`);
};

const formatDate = (dateStr) => {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
};

const formatTime = (timeStr) => {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':');
  const d = new Date();
  d.setHours(Number(h), Number(m));
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

const statuses = ['present', 'absent', 'late', 'excused'];

const MarkAttendance = () => {
  const [searchParams] = useSearchParams();
  const [classes, setClasses]           = useState([]);
  const [selectedClass, setSelectedClass] = useState(searchParams.get('classId') || '');
  const [selectedClassInfo, setSelectedClassInfo] = useState(null);
  const [date, setDate]                 = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents]         = useState([]);
  const [attendance, setAttendance]     = useState({});
  const [existing, setExisting]         = useState({});
  const [loading, setLoading]           = useState(false);
  const [saving, setSaving]             = useState(false);

  const isLocked   = checkLocked(selectedClassInfo);
  const hasStarted = checkStarted(selectedClassInfo);

  useEffect(() => {
    API.get('/classes').then(r => setClasses(r.data.classes));
  }, []);

  useEffect(() => {
    if (!selectedClass) { setSelectedClassInfo(null); return; }
    setLoading(true);
    Promise.all([
      API.get(`/classes/${selectedClass}`),
      API.get(`/attendance/class/${selectedClass}?date=${date}`)
    ]).then(([cls, att]) => {
      const classData = cls.data.class;
      setSelectedClassInfo(classData);
      const enrolled = classData.enrollments?.map(e => e.student) || [];
      setStudents(enrolled);
      const existMap = {}, attMap = {};
      att.data.records.forEach(r => { existMap[r.studentId] = r; attMap[r.studentId] = r.status; });
      setExisting(existMap);
      const initAtt = {};
      enrolled.forEach(s => { initAtt[s.id] = attMap[s.id] || 'present'; });
      setAttendance(initAtt);
    }).finally(() => setLoading(false));
  }, [selectedClass, date]);

  const setStatus = (studentId, status) => {
    if (isLocked || !hasStarted) return;
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = async () => {
    if (isLocked)   return toast.error('Attendance is locked for this class');
    if (!hasStarted) return toast.error('Class has not started yet');
    if (!selectedClass || students.length === 0) return toast.error('Select a class with students');
    setSaving(true);
    try {
      const attendanceData = students.map(s => ({ studentId: s.id, status: attendance[s.id] || 'absent' }));
      await API.post('/attendance/mark', { classId: selectedClass, date, attendanceData });
      toast.success('Attendance saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving');
    } finally { setSaving(false); }
  };

  const stats = students.reduce((acc, s) => {
    acc[attendance[s.id] || 'absent'] = (acc[attendance[s.id] || 'absent'] || 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left"><h2>Mark Attendance</h2><p>Record student attendance for your classes</p></div>
        {students.length > 0 && !isLocked && hasStarted && (
          <button className="btn btn-success" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : '✓ Save Attendance'}
          </button>
        )}
      </div>

      {/* Locked banner */}
      {isLocked && (
        <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 12, padding: '14px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 22 }}>🔒</span>
          <div>
            <div style={{ fontWeight: 700, color: '#991b1b', marginBottom: 2 }}>Attendance Locked</div>
            <div style={{ fontSize: '0.85rem', color: '#b91c1c' }}>This class ended more than 2 days ago. Records are view-only.</div>
          </div>
        </div>
      )}

      {/* Not started banner */}
      {!isLocked && selectedClassInfo && !hasStarted && (
        <div style={{ background: '#fef9c3', border: '1px solid #fde68a', borderRadius: 12, padding: '14px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 22 }}>⏳</span>
          <div>
            <div style={{ fontWeight: 700, color: '#854d0e', marginBottom: 2 }}>Class Not Started Yet</div>
            <div style={{ fontSize: '0.85rem', color: '#92400e' }}>
              Attendance can be marked from {formatTime(selectedClassInfo.startTime)} on {formatDate(selectedClassInfo.classDate)}.
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filters-row">
          <div style={{ flex: 1 }}>
            <label className="form-label">Select Class</label>
            <select className="form-input" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              <option value="">-- Choose Class --</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.subject}{c.classDate ? ` (${c.classDate})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Date</label>
            <input type="date" className="form-input" value={date} onChange={e => setDate(e.target.value)} max={new Date().toISOString().split('T')[0]} />
          </div>
        </div>

        {selectedClassInfo?.classDate && (
          <div style={{ marginTop: 12, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <span className="text-sm text-muted">📅 {formatDate(selectedClassInfo.classDate)}</span>
            {selectedClassInfo.startTime && (
              <span className="text-sm text-muted">
                🕐 {formatTime(selectedClassInfo.startTime)}
                {selectedClassInfo.endTime && ` — ${formatTime(selectedClassInfo.endTime)}`}
              </span>
            )}
          </div>
        )}

        {students.length > 0 && !isLocked && hasStarted && (
          <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
            {statuses.map(s => (
              <span key={s} className={`badge badge-${s === 'present' ? 'success' : s === 'absent' ? 'danger' : s === 'late' ? 'warning' : 'purple'}`}>
                {s.charAt(0).toUpperCase() + s.slice(1)}: {stats[s] || 0}
              </span>
            ))}
            <div style={{ marginLeft: 'auto' }}>
              <button className="btn btn-outline btn-sm" onClick={() => { const a = {}; students.forEach(s => a[s.id] = 'present'); setAttendance(a); }}>
                All Present
              </button>
            </div>
          </div>
        )}
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div>
      : !selectedClass ? (
        <div className="empty-state card">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" /></svg>
          <h3>Select a Class</h3><p>Choose a class above to start marking attendance</p>
        </div>
      ) : students.length === 0 ? (
        <div className="empty-state card"><h3>No Students Enrolled</h3><p>Ask admin to enroll students in this class</p></div>
      ) : (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: '1rem' }}>{students.length} Students</h3>
            {isLocked && <span style={{ background: '#fee2e2', color: '#991b1b', padding: '4px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 700 }}>🔒 View Only</span>}
            {!hasStarted && !isLocked && <span style={{ background: '#fef9c3', color: '#854d0e', padding: '4px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 700 }}>⏳ Class Not Started</span>}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {students.map((s, i) => (
              <div key={s.id} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '12px 16px', background: 'var(--bg-light)',
                borderRadius: 10, border: '1px solid var(--border)',
                opacity: (isLocked || !hasStarted) ? 0.8 : 1,
              }}>
                <span className="text-muted text-sm" style={{ width: 28, textAlign: 'right' }}>{i + 1}</span>

                {/* ✅ Avatar shows profile pic */}
                <Avatar user={s} size={38} />

                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.name}</div>
                  <div className="text-muted text-sm">{s.studentId || s.email}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {statuses.map(st => (
                    <button
                      key={st}
                      className={`status-btn ${st} ${attendance[s.id] === st ? 'active' : ''}`}
                      onClick={() => setStatus(s.id, st)}
                      disabled={isLocked || !hasStarted}
                      style={{ cursor: (isLocked || !hasStarted) ? 'not-allowed' : 'pointer' }}
                    >
                      {st.charAt(0).toUpperCase() + st.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {!isLocked && hasStarted && (
            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-success" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : '✓ Save All Attendance'}
              </button>
            </div>
          )}
          {isLocked && (
            <div style={{ marginTop: 16, textAlign: 'center', color: '#991b1b', fontSize: '0.85rem' }}>
              🔒 This attendance record is locked and cannot be modified
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MarkAttendance;