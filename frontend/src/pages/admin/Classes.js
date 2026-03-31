// import React, { useState, useEffect } from 'react';
// import API from '../../utils/api';
// import toast from 'react-hot-toast';

// const DEPARTMENTS = [
//   'Information Technology',
//   'Computer Science',
//   'Electronics',
//   'Mechanical',
//   'Civil',
//   'Electrical',
//   'Chemical',
//   'Other',
// ];

// const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// // ─── Helpers ──────────────────────────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return null;
//   return new Date(dateStr).toLocaleDateString('en-IN', {
//     weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
//   });
// };

// const formatTime = (timeStr) => {
//   if (!timeStr) return null;
//   const [h, m] = timeStr.split(':');
//   const d = new Date();
//   d.setHours(Number(h), Number(m));
//   return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
// };

// const getClassStatus = (cls) => {
//   if (!cls.classDate || !cls.startTime) return null;
//   const now     = new Date();
//   const startAt = new Date(`${cls.classDate}T${cls.startTime}`);
//   const lockAt  = new Date(startAt.getTime() + 2 * 24 * 60 * 60 * 1000);
//   if (now < startAt)  return 'upcoming';
//   if (now >= lockAt)  return 'locked';
//   return 'active';
// };

// // ─── Create / Edit Class Modal ────────────────────────────────────────────────
// const ClassModal = ({ cls, teachers, onClose, onSave }) => {
//   const [form, setForm] = useState(
//     cls ? {
//       ...cls,
//       teacherId:  cls.teacherId  ?? '',
//       department: cls.department ?? '',
//       semester:   cls.semester   ?? '',
//       classDate:  cls.classDate  ?? '',
//       startTime:  cls.startTime  ?? '',
//       endTime:    cls.endTime    ?? '',
//     } : {
//       name: '', subject: '', description: '',
//       teacherId: '', schedule: '', room: '',
//       department: '', semester: '',
//       classDate: '', startTime: '', endTime: '',  // ✅ NEW
//     }
//   );
//   const [loading, setLoading] = useState(false);

//   // Filter teachers by selected department
//   const filteredTeachers = form.department
//     ? teachers.filter(t => t.department === form.department)
//     : teachers;

//   const handleDepartmentChange = (e) => {
//     const newDept = e.target.value;
//     const teacherStillValid = teachers.find(
//       t => t.id === Number(form.teacherId) && t.department === newDept
//     );
//     setForm({ ...form, department: newDept, teacherId: teacherStillValid ? form.teacherId : '' });
//   };

//   // ✅ Validate: endTime must be after startTime
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (form.startTime && form.endTime && form.endTime <= form.startTime) {
//       toast.error('End time must be after start time');
//       return;
//     }

//     setLoading(true);
//     try {
//       if (cls) {
//         await API.put(`/classes/${cls.id}`, form);
//         toast.success('Class updated');
//       } else {
//         await API.post('/classes', form);
//         toast.success('Class created');
//       }
//       onSave();
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
//       <div className="modal" style={{ maxWidth: 560 }}>
//         <div className="modal-header">
//           <h3>{cls ? 'Edit Class' : 'Create New Class'}</h3>
//           <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
//         </div>

//         <form onSubmit={handleSubmit}>
//           {/* Class Name + Subject */}
//           <div className="grid-2">
//             <div className="form-group">
//               <label className="form-label">Class Name *</label>
//               <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
//             </div>
//             <div className="form-group">
//               <label className="form-label">Subject *</label>
//               <input className="form-input" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required />
//             </div>
//           </div>

//           {/* ✅ NEW: Class Date + Room */}
//           <div className="grid-2">
//             <div className="form-group">
//               <label className="form-label">Class Date *</label>
//               <input
//                 type="date"
//                 className="form-input"
//                 value={form.classDate}
//                 onChange={e => setForm({ ...form, classDate: e.target.value })}
//                 required
//               />
//             </div>
//             <div className="form-group">
//               <label className="form-label">Room</label>
//               <input className="form-input" placeholder="e.g. Room 101" value={form.room} onChange={e => setForm({ ...form, room: e.target.value })} />
//             </div>
//           </div>

//           {/* ✅ NEW: Start Time + End Time */}
//           <div className="grid-2">
//             <div className="form-group">
//               <label className="form-label">Start Time *</label>
//               <input
//                 type="time"
//                 className="form-input"
//                 value={form.startTime}
//                 onChange={e => setForm({ ...form, startTime: e.target.value })}
//                 required
//               />
//               <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
//                 Teacher can mark attendance from this time
//               </small>
//             </div>
//             <div className="form-group">
//               <label className="form-label">End Time</label>
//               <input
//                 type="time"
//                 className="form-input"
//                 value={form.endTime}
//                 onChange={e => setForm({ ...form, endTime: e.target.value })}
//               />
//               <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
//                 Attendance locked 2 days after start time
//               </small>
//             </div>
//           </div>

//           {/* Department + Semester */}
//           <div className="grid-2">
//             <div className="form-group">
//               <label className="form-label">Department</label>
//               <select className="form-input" value={form.department} onChange={handleDepartmentChange}>
//                 <option value="">-- All Departments --</option>
//                 {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
//               </select>
//               <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
//                 Only students from this department can be enrolled
//               </small>
//             </div>
//             <div className="form-group">
//               <label className="form-label">Semester</label>
//               <select className="form-input" value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })}>
//                 <option value="">-- All Semesters --</option>
//                 {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
//               </select>
//               <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
//                 Only students of this semester can be enrolled
//               </small>
//             </div>
//           </div>

//           {/* Teacher — filtered by department */}
//           <div className="form-group">
//             <label className="form-label">Assign Teacher</label>
//             <select className="form-input" value={form.teacherId} onChange={e => setForm({ ...form, teacherId: e.target.value })}>
//               <option value="">-- Select Teacher --</option>
//               {filteredTeachers.map(t => (
//                 <option key={t.id} value={t.id}>{t.name} ({t.department || 'N/A'})</option>
//               ))}
//             </select>
//             {form.department && (
//               <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
//                 Showing {filteredTeachers.length} teacher{filteredTeachers.length !== 1 ? 's' : ''} from {form.department}
//               </small>
//             )}
//           </div>

//           {/* Description */}
//           <div className="form-group">
//             <label className="form-label">Description</label>
//             <textarea className="form-input" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
//           </div>

//           <div style={{ display: 'flex', gap: 10 }}>
//             <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Class'}</button>
//             <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// // ─── Enroll Students Modal ────────────────────────────────────────────────────
// const EnrollModal = ({ cls, onClose }) => {
//   const [students, setStudents] = useState([]);
//   const [search, setSearch] = useState('');
//   const [loading, setLoading] = useState(true);
//   const [enrolling, setEnrolling] = useState(null);
//   const [enrollingAll, setEnrollingAll] = useState(false);

//   useEffect(() => {
//     setLoading(true);
//     API.get(`/classes/${cls.id}/eligible-students`)
//       .then(r => setStudents(r.data.students))
//       .catch(() => toast.error('Failed to load students'))
//       .finally(() => setLoading(false));
//   }, [cls.id]);

//   const filtered = students.filter(s =>
//     s.name.toLowerCase().includes(search.toLowerCase()) ||
//     s.email.toLowerCase().includes(search.toLowerCase()) ||
//     (s.studentId || '').toLowerCase().includes(search.toLowerCase())
//   );

//   const enroll = async (studentId) => {
//     setEnrolling(studentId);
//     try {
//       await API.post(`/classes/${cls.id}/enroll`, { studentId });
//       toast.success('Student enrolled!');
//       setStudents(prev => prev.filter(s => s.id !== studentId));
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Error enrolling student');
//     } finally {
//       setEnrolling(null);
//     }
//   };

//   const enrollAll = async () => {
//     if (filtered.length === 0) return;
//     if (!window.confirm(`Enroll all ${filtered.length} students in ${cls.name}?`)) return;
//     setEnrollingAll(true);
//     let success = 0, failed = 0;
//     for (const s of filtered) {
//       try {
//         await API.post(`/classes/${cls.id}/enroll`, { studentId: s.id });
//         success++;
//         setStudents(prev => prev.filter(st => st.id !== s.id));
//       } catch { failed++; }
//     }
//     setEnrollingAll(false);
//     if (failed === 0) toast.success(`All ${success} students enrolled!`);
//     else toast.success(`${success} enrolled, ${failed} failed`);
//   };

//   return (
//     <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
//       <div className="modal">
//         <div className="modal-header">
//           <div>
//             <h3>Enroll Students — {cls.name}</h3>
//             <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
//               {cls.department && (
//                 <span style={{ background: 'var(--primary-light, #e0e7ff)', color: 'var(--primary, #6366f1)', padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600 }}>
//                   🏢 {cls.department}
//                 </span>
//               )}
//               {cls.semester && (
//                 <span style={{ background: 'var(--success-light, #dcfce7)', color: 'var(--success, #16a34a)', padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600 }}>
//                   📅 Semester {cls.semester}
//                 </span>
//               )}
//               {!cls.department && !cls.semester && (
//                 <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Showing all students</span>
//               )}
//             </div>
//           </div>
//           <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
//         </div>

//         <input className="form-input" placeholder="Search by name, email or student ID..." value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 16 }} />

//         <div style={{ maxHeight: 320, overflowY: 'auto' }}>
//           {loading ? (
//             <div style={{ textAlign: 'center', padding: 32 }}><div className="spinner" /></div>
//           ) : filtered.length === 0 ? (
//             <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
//               {students.length === 0
//                 ? `No eligible students found${cls.department ? ` for ${cls.department}` : ''}${cls.semester ? ` Sem ${cls.semester}` : ''}`
//                 : 'No students match your search'}
//             </div>
//           ) : (
//             filtered.map(s => (
//               <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
//                 <div>
//                   <div style={{ fontWeight: 600 }}>{s.name}</div>
//                   <div className="text-muted text-sm">{s.email} · {s.studentId || 'No ID'}</div>
//                   <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
//                     {s.department && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>🏢 {s.department}</span>}
//                     {s.semester && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>· Sem {s.semester}</span>}
//                   </div>
//                 </div>
//                 <button className="btn btn-success btn-sm" onClick={() => enroll(s.id)} disabled={enrolling === s.id || enrollingAll}>
//                   {enrolling === s.id ? '...' : 'Enroll'}
//                 </button>
//               </div>
//             ))
//           )}
//         </div>

//         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
//           <span className="text-muted text-sm">{filtered.length} student{filtered.length !== 1 ? 's' : ''} available</span>
//           <div style={{ display: 'flex', gap: 10 }}>
//             {filtered.length > 0 && (
//               <button className="btn btn-primary btn-sm" onClick={enrollAll} disabled={enrollingAll}>
//                 {enrollingAll ? 'Enrolling...' : `Enroll All (${filtered.length})`}
//               </button>
//             )}
//             <button className="btn btn-outline" onClick={onClose}>Close</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ─── Main Classes Page ────────────────────────────────────────────────────────
// const ClassesPage = () => {
//   const [classes, setClasses] = useState([]);
//   const [teachers, setTeachers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [modal, setModal] = useState(null);
//   const [enrollModal, setEnrollModal] = useState(null);

//   const fetchData = async () => {
//     setLoading(true);
//     const [c, t] = await Promise.all([API.get('/classes'), API.get('/users?role=teacher')]);
//     setClasses(c.data.classes);
//     setTeachers(t.data.users);
//     setLoading(false);
//   };

//   useEffect(() => { fetchData(); }, []);

//   const handleDelete = async (id) => {
//     if (!window.confirm('Delete this class?')) return;
//     try { await API.delete(`/classes/${id}`); toast.success('Class deleted'); fetchData(); }
//     catch { toast.error('Error deleting class'); }
//   };

//   // ✅ Group classes by date for better organization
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
//         <div className="topbar-left"><h2>Classes</h2><p>Manage all classes and subjects</p></div>
//         <button className="btn btn-primary" onClick={() => setModal('add')}>+ Create Class</button>
//       </div>

//       {loading ? <div className="loading-center"><div className="spinner" /></div> : (
//         <>
//           {sortedDates.map(date => (
//             <div key={date} style={{ marginBottom: 28 }}>
//               {/* ✅ Date group header */}
//               <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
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

//               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 20 }}>
//                 {grouped[date].map(cls => {
//                   const status = getClassStatus(cls);
//                   const statusStyles = {
//                     upcoming: { bg: '#fef9c3', color: '#854d0e', label: '⏳ Upcoming' },
//                     active:   { bg: '#dcfce7', color: '#166534', label: '✅ Active'   },
//                     locked:   { bg: '#fee2e2', color: '#991b1b', label: '🔒 Locked'  },
//                   };

//                   return (
//                     <div key={cls.id} className="card" style={{ position: 'relative' }}>
//                       {/* Edit / Delete buttons */}
//                       <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 6 }}>
//                         <button className="btn btn-outline btn-sm" onClick={() => setModal(cls)}>Edit</button>
//                         <button className="btn btn-danger btn-sm" onClick={() => handleDelete(cls.id)}>✕</button>
//                       </div>

//                       <div style={{ marginBottom: 12 }}>
//                         <div style={{ width: 42, height: 42, background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginBottom: 12 }}>📚</div>
//                         <h3 style={{ fontSize: '1.05rem', marginBottom: 4 }}>{cls.name}</h3>
//                         <p className="text-muted text-sm">{cls.subject}</p>
//                       </div>

//                       {/* ✅ Status badge */}
//                       {status && (
//                         <div style={{ marginBottom: 8 }}>
//                           <span style={{
//                             background: statusStyles[status].bg,
//                             color: statusStyles[status].color,
//                             padding: '2px 10px', borderRadius: 20,
//                             fontSize: '0.72rem', fontWeight: 700,
//                           }}>
//                             {statusStyles[status].label}
//                           </span>
//                         </div>
//                       )}

//                       {/* Department + Semester badges */}
//                       {(cls.department || cls.semester) && (
//                         <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
//                           {cls.department && <span style={{ background: 'var(--primary-light, #e0e7ff)', color: 'var(--primary, #6366f1)', padding: '2px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600 }}>{cls.department}</span>}
//                           {cls.semester && <span style={{ background: 'var(--success-light, #dcfce7)', color: 'var(--success, #16a34a)', padding: '2px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600 }}>Sem {cls.semester}</span>}
//                         </div>
//                       )}

//                       <div className="divider" />

//                       <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
//                         <div className="text-sm"><span className="text-muted">Teacher: </span>{cls.teacher?.name || 'Unassigned'}</div>
//                         {/* ✅ Show date + time */}
//                         {cls.classDate && (
//                           <div className="text-sm">📅 {formatDate(cls.classDate)}</div>
//                         )}
//                         {cls.startTime && (
//                           <div className="text-sm">
//                             🕐 {formatTime(cls.startTime)}
//                             {cls.endTime && ` — ${formatTime(cls.endTime)}`}
//                           </div>
//                         )}
//                         {!cls.classDate && cls.schedule && (
//                           <div className="text-sm"><span className="text-muted">Schedule: </span>{cls.schedule}</div>
//                         )}
//                         {cls.room && <div className="text-sm">📍 {cls.room}</div>}
//                       </div>

//                       <button
//                         className="btn btn-outline btn-sm"
//                         style={{ marginTop: 14, width: '100%', justifyContent: 'center' }}
//                         onClick={() => setEnrollModal(cls)}
//                       >
//                         + Enroll Students
//                       </button>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           ))}

//           {classes.length === 0 && (
//             <div className="empty-state">
//               <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13" />
//               </svg>
//               <h3>No Classes Yet</h3><p>Create your first class to get started</p>
//             </div>
//           )}
//         </>
//       )}

//       {modal && <ClassModal cls={modal !== 'add' ? modal : null} teachers={teachers} onClose={() => setModal(null)} onSave={() => { setModal(null); fetchData(); }} />}
//       {enrollModal && <EnrollModal cls={enrollModal} onClose={() => setEnrollModal(null)} />}
//     </div>
//   );

  
// };

// export default ClassesPage;



import React, { useState, useEffect } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';

const DEPARTMENTS = [
  'Information Technology', 'Computer Science', 'Electronics',
  'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Other',
];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });
};

const formatTime = (timeStr) => {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':');
  const d = new Date();
  d.setHours(Number(h), Number(m));
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

const getClassStatus = (cls) => {
  if (!cls.classDate || !cls.startTime) return null;
  const now     = new Date();
  const startAt = new Date(`${cls.classDate}T${cls.startTime}`);
  const lockAt  = new Date(startAt.getTime() + 2 * 24 * 60 * 60 * 1000);
  if (now < startAt)  return 'upcoming';
  if (now >= lockAt)  return 'locked';
  return 'active';
};

const statusStyles = {
  upcoming: { bg: '#fef9c3', color: '#854d0e', label: '⏳ Upcoming' },
  active:   { bg: '#dcfce7', color: '#166534', label: '✅ Active'   },
  locked:   { bg: '#fee2e2', color: '#991b1b', label: '🔒 Locked'  },
};

// ─── Create / Edit Class Modal ────────────────────────────────────────────────
const ClassModal = ({ cls, teachers, onClose, onSave }) => {
  const [form, setForm] = useState(cls ? {
    ...cls,
    teacherId:  cls.teacherId  ?? '',
    department: cls.department ?? '',
    semester:   cls.semester   ?? '',
    classDate:  cls.classDate  ?? '',
    startTime:  cls.startTime  ?? '',
    endTime:    cls.endTime    ?? '',
  } : {
    name: '', subject: '', description: '',
    teacherId: '', schedule: '', room: '',
    department: '', semester: '',
    classDate: '', startTime: '', endTime: '',
  });
  const [loading, setLoading] = useState(false);

  const filteredTeachers = form.department
    ? teachers.filter(t => t.department === form.department)
    : teachers;

  const handleDepartmentChange = (e) => {
    const newDept = e.target.value;
    const teacherStillValid = teachers.find(t => t.id === Number(form.teacherId) && t.department === newDept);
    setForm({ ...form, department: newDept, teacherId: teacherStillValid ? form.teacherId : '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.startTime && form.endTime && form.endTime <= form.startTime) {
      toast.error('End time must be after start time');
      return;
    }
    setLoading(true);
    try {
      if (cls) { await API.put(`/classes/${cls.id}`, form); toast.success('Class updated'); }
      else      { await API.post('/classes', form);          toast.success('Class created'); }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <h3>{cls ? 'Edit Class' : 'Create New Class'}</h3>
          <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Class Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <input className="form-input" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Class Date *</label>
              <input type="date" className="form-input" value={form.classDate} onChange={e => setForm({ ...form, classDate: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Room</label>
              <input className="form-input" placeholder="e.g. Room 101" value={form.room} onChange={e => setForm({ ...form, room: e.target.value })} />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Start Time *</label>
              <input type="time" className="form-input" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} required />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Teacher can mark from this time</small>
            </div>
            <div className="form-group">
              <label className="form-label">End Time</label>
              <input type="time" className="form-input" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Locked 2 days after start</small>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-input" value={form.department} onChange={handleDepartmentChange}>
                <option value="">-- All Departments --</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Semester</label>
              <select className="form-input" value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })}>
                <option value="">-- All Semesters --</option>
                {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Assign Teacher</label>
            <select className="form-input" value={form.teacherId} onChange={e => setForm({ ...form, teacherId: e.target.value })}>
              <option value="">-- Select Teacher --</option>
              {filteredTeachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.department || 'N/A'})</option>)}
            </select>
            {form.department && (
              <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                Showing {filteredTeachers.length} teacher{filteredTeachers.length !== 1 ? 's' : ''} from {form.department}
              </small>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Class'}</button>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Enroll Students Modal ────────────────────────────────────────────────────
const EnrollModal = ({ cls, onClose }) => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [enrollingAll, setEnrollingAll] = useState(false);

  useEffect(() => {
    setLoading(true);
    API.get(`/classes/${cls.id}/eligible-students`)
      .then(r => setStudents(r.data.students))
      .catch(() => toast.error('Failed to load students'))
      .finally(() => setLoading(false));
  }, [cls.id]);

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    (s.studentId || '').toLowerCase().includes(search.toLowerCase())
  );

  const enroll = async (studentId) => {
    setEnrolling(studentId);
    try {
      await API.post(`/classes/${cls.id}/enroll`, { studentId });
      toast.success('Student enrolled!');
      setStudents(prev => prev.filter(s => s.id !== studentId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error enrolling student');
    } finally { setEnrolling(null); }
  };

  const enrollAll = async () => {
    if (filtered.length === 0) return;
    if (!window.confirm(`Enroll all ${filtered.length} students in ${cls.name}?`)) return;
    setEnrollingAll(true);
    let success = 0, failed = 0;
    for (const s of filtered) {
      try {
        await API.post(`/classes/${cls.id}/enroll`, { studentId: s.id });
        success++;
        setStudents(prev => prev.filter(st => st.id !== s.id));
      } catch { failed++; }
    }
    setEnrollingAll(false);
    if (failed === 0) toast.success(`All ${success} students enrolled!`);
    else toast.success(`${success} enrolled, ${failed} failed`);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h3>Enroll Students — {cls.name}</h3>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              {cls.department && <span style={{ background: 'var(--primary-light, #e0e7ff)', color: 'var(--primary, #6366f1)', padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600 }}>🏢 {cls.department}</span>}
              {cls.semester && <span style={{ background: 'var(--success-light, #dcfce7)', color: 'var(--success, #16a34a)', padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600 }}>📅 Semester {cls.semester}</span>}
              {!cls.department && !cls.semester && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Showing all students</span>}
            </div>
          </div>
          <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
        </div>
        <input className="form-input" placeholder="Search by name, email or student ID..." value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 16 }} />
        <div style={{ maxHeight: 320, overflowY: 'auto' }}>
          {loading ? <div style={{ textAlign: 'center', padding: 32 }}><div className="spinner" /></div>
          : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
              {students.length === 0 ? `No eligible students found` : 'No students match your search'}
            </div>
          ) : filtered.map(s => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{s.name}</div>
                <div className="text-muted text-sm">{s.email} · {s.studentId || 'No ID'}</div>
              </div>
              <button className="btn btn-success btn-sm" onClick={() => enroll(s.id)} disabled={enrolling === s.id || enrollingAll}>
                {enrolling === s.id ? '...' : 'Enroll'}
              </button>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
          <span className="text-muted text-sm">{filtered.length} student{filtered.length !== 1 ? 's' : ''} available</span>
          <div style={{ display: 'flex', gap: 10 }}>
            {filtered.length > 0 && (
              <button className="btn btn-primary btn-sm" onClick={enrollAll} disabled={enrollingAll}>
                {enrollingAll ? 'Enrolling...' : `Enroll All (${filtered.length})`}
              </button>
            )}
            <button className="btn btn-outline" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Classes Page ────────────────────────────────────────────────────────
const ClassesPage = () => {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [enrollModal, setEnrollModal] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    const [c, t] = await Promise.all([API.get('/classes'), API.get('/users?role=teacher')]);
    setClasses(c.data.classes);
    setTeachers(t.data.users);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this class?')) return;
    try { await API.delete(`/classes/${id}`); toast.success('Class deleted'); fetchData(); }
    catch { toast.error('Error deleting class'); }
  };

  const grouped = classes.reduce((acc, cls) => {
    const key = cls.classDate || 'No Date';
    if (!acc[key]) acc[key] = [];
    acc[key].push(cls);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort((a, b) => {
    if (a === 'No Date') return 1;
    if (b === 'No Date') return -1;
    return new Date(b) - new Date(a); // newest first
  });

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left"><h2>Classes</h2><p>Manage all classes and subjects</p></div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>+ Create Class</button>
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div> : (
        <>
          {sortedDates.map(date => (
            <div key={date} style={{ marginBottom: 24 }}>

              {/* Date group header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <div style={{ background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', color: '#fff', padding: '3px 14px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 700 }}>
                  {date === 'No Date' ? 'No Date Set' : formatDate(date)}
                </div>
                <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                <span className="text-muted text-sm">{grouped[date].length} class{grouped[date].length !== 1 ? 'es' : ''}</span>
              </div>

              {/* ✅ COMPACT TABLE layout instead of big cards */}
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table" style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th>Class</th>
                      <th>Time</th>
                      <th>Teacher</th>
                      <th>Dept / Sem</th>
                      <th>Room</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grouped[date].map(cls => {
                      const status = getClassStatus(cls);
                      return (
                        <tr key={cls.id}>
                          {/* Class name + subject */}
                          <td>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{cls.name}</div>
                            <div className="text-muted text-sm">{cls.subject}</div>
                          </td>

                          {/* Time */}
                          <td>
                            {cls.startTime
                              ? <div className="text-sm">
                                  🕐 {formatTime(cls.startTime)}
                                  {cls.endTime && <><br /><span className="text-muted">{formatTime(cls.endTime)}</span></>}
                                </div>
                              : <span className="text-muted text-sm">{cls.schedule || '—'}</span>
                            }
                          </td>

                          {/* Teacher */}
                          <td>
                            <span className="text-sm">{cls.teacher?.name || <span className="text-muted">Unassigned</span>}</span>
                          </td>

                          {/* Dept + Sem */}
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              {cls.department && (
                                <span style={{ background: 'var(--primary-light, #e0e7ff)', color: 'var(--primary, #6366f1)', padding: '1px 8px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                  {cls.department.split(' ').map(w => w[0]).join('')}
                                </span>
                              )}
                              {cls.semester && (
                                <span style={{ background: 'var(--success-light, #dcfce7)', color: 'var(--success, #16a34a)', padding: '1px 8px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 600 }}>
                                  Sem {cls.semester}
                                </span>
                              )}
                              {!cls.department && !cls.semester && <span className="text-muted text-sm">—</span>}
                            </div>
                          </td>

                          {/* Room */}
                          <td>
                            <span className="text-sm">{cls.room || <span className="text-muted">—</span>}</span>
                          </td>

                          {/* Status */}
                          <td>
                            {status
                              ? <span style={{ background: statusStyles[status].bg, color: statusStyles[status].color, padding: '2px 8px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                                  {statusStyles[status].label}
                                </span>
                              : <span className="text-muted text-sm">—</span>
                            }
                          </td>

                          {/* Actions */}
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'nowrap' }}>
                              <button className="btn btn-outline btn-sm" onClick={() => setModal(cls)}>Edit</button>
                              <button className="btn btn-success btn-sm" onClick={() => setEnrollModal(cls)}>Enroll</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(cls.id)}>✕</button>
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
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13" />
              </svg>
              <h3>No Classes Yet</h3><p>Create your first class to get started</p>
            </div>
          )}
        </>
      )}

      {modal && <ClassModal cls={modal !== 'add' ? modal : null} teachers={teachers} onClose={() => setModal(null)} onSave={() => { setModal(null); fetchData(); }} />}
      {enrollModal && <EnrollModal cls={enrollModal} onClose={() => setEnrollModal(null)} />}
    </div>
  );
};

export default ClassesPage;