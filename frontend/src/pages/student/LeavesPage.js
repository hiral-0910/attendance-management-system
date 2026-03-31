// import React, { useState, useEffect } from 'react';
// import API from '../../utils/api';
// import toast from 'react-hot-toast';

// // ─── Status Badge ─────────────────────────────────────────────────────────────
// const StatusBadge = ({ status }) => {
//   const styles = {
//     pending:  { background: '#fef9c3', color: '#854d0e' },
//     approved: { background: '#dcfce7', color: '#166534' },
//     rejected: { background: '#fee2e2', color: '#991b1b' },
//   };
//   const icons = { pending: '⏳', approved: '✅', rejected: '❌' };
//   return (
//     <span style={{
//       ...styles[status],
//       padding: '3px 12px', borderRadius: 20,
//       fontSize: '0.75rem', fontWeight: 700,
//       textTransform: 'capitalize',
//     }}>
//       {icons[status]} {status}
//     </span>
//   );
// };

// // ─── Apply Leave Modal ────────────────────────────────────────────────────────
// const ApplyModal = ({ onClose, onSave }) => {
//   const today = new Date().toISOString().split('T')[0];
//   const [form, setForm] = useState({ fromDate: today, toDate: today, reason: '' });
//   const [loading, setLoading] = useState(false);

//   // Calculate number of days
//   const days = form.fromDate && form.toDate
//     ? Math.ceil((new Date(form.toDate) - new Date(form.fromDate)) / (1000 * 60 * 60 * 24)) + 1
//     : 0;

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (days < 1) return toast.error('To date must be on or after From date');
//     setLoading(true);
//     try {
//       await API.post('/leaves', form);
//       toast.success('Leave application submitted!');
//       onSave();
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Error submitting leave');
//     } finally { setLoading(false); }
//   };

//   return (
//     <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
//       <div className="modal" style={{ maxWidth: 480 }}>
//         <div className="modal-header">
//           <h3>Apply for Leave</h3>
//           <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
//         </div>
//         <form onSubmit={handleSubmit}>
//           <div className="grid-2">
//             <div className="form-group">
//               <label className="form-label">From Date *</label>
//               <input
//                 type="date"
//                 className="form-input"
//                 value={form.fromDate}
//                 min={today}
//                 onChange={e => setForm({ ...form, fromDate: e.target.value })}
//                 required
//               />
//             </div>
//             <div className="form-group">
//               <label className="form-label">To Date *</label>
//               <input
//                 type="date"
//                 className="form-input"
//                 value={form.toDate}
//                 min={form.fromDate || today}
//                 onChange={e => setForm({ ...form, toDate: e.target.value })}
//                 required
//               />
//             </div>
//           </div>

//           {/* Days preview */}
//           {days > 0 && (
//             <div style={{
//               background: 'var(--bg-secondary, #f8fafc)',
//               borderRadius: 8, padding: '8px 14px',
//               marginBottom: 14, fontSize: '0.85rem',
//               color: 'var(--text-muted)',
//             }}>
//               📅 Total: <strong>{days} day{days > 1 ? 's' : ''}</strong>
//             </div>
//           )}

//           <div className="form-group">
//             <label className="form-label">Reason *</label>
//             <textarea
//               className="form-input"
//               rows={4}
//               placeholder="Briefly describe the reason for your leave..."
//               value={form.reason}
//               onChange={e => setForm({ ...form, reason: e.target.value })}
//               required
//               style={{ resize: 'vertical' }}
//             />
//           </div>

//           <div style={{ display: 'flex', gap: 10 }}>
//             <button type="submit" className="btn btn-primary" disabled={loading}>
//               {loading ? 'Submitting...' : 'Submit Application'}
//             </button>
//             <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// // ─── Leaves Page (shared for student + teacher) ───────────────────────────────
// const LeavesPage = () => {
//   const [leaves, setLeaves] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [showModal, setShowModal] = useState(false);
//   const [filter, setFilter] = useState('');

//   const fetchLeaves = async () => {
//     setLoading(true);
//     try {
//       const { data } = await API.get('/leaves/my');
//       setLeaves(data.leaves);
//     } catch { toast.error('Failed to load leaves'); }
//     finally { setLoading(false); }
//   };

//   useEffect(() => { fetchLeaves(); }, []);

//   const handleCancel = async (id) => {
//     if (!window.confirm('Cancel this leave application?')) return;
//     try {
//       await API.delete(`/leaves/${id}`);
//       toast.success('Leave cancelled');
//       fetchLeaves();
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Error');
//     }
//   };

//   const filtered = filter ? leaves.filter(l => l.status === filter) : leaves;

//   // Stats
//   const stats = {
//     total:    leaves.length,
//     pending:  leaves.filter(l => l.status === 'pending').length,
//     approved: leaves.filter(l => l.status === 'approved').length,
//     rejected: leaves.filter(l => l.status === 'rejected').length,
//   };

//   return (
//     <div>
//       <div className="topbar">
//         <div className="topbar-left">
//           <h2>My Leaves</h2>
//           <p>Apply and track your leave applications</p>
//         </div>
//         <button className="btn btn-primary" onClick={() => setShowModal(true)}>
//           + Apply for Leave
//         </button>
//       </div>

//       {/* Stats Row */}
//       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px,1fr))', gap: 16, marginBottom: 24 }}>
//         {[
//           { label: 'Total',    value: stats.total,    color: '#6366f1', bg: '#e0e7ff' },
//           { label: 'Pending',  value: stats.pending,  color: '#854d0e', bg: '#fef9c3' },
//           { label: 'Approved', value: stats.approved, color: '#166534', bg: '#dcfce7' },
//           { label: 'Rejected', value: stats.rejected, color: '#991b1b', bg: '#fee2e2' },
//         ].map(s => (
//           <div key={s.label} className="card" style={{ textAlign: 'center', padding: '16px 12px' }}>
//             <div style={{ fontSize: '1.8rem', fontWeight: 800, color: s.color }}>{s.value}</div>
//             <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
//           </div>
//         ))}
//       </div>

//       {/* Filter Tabs */}
//       <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
//         {['', 'pending', 'approved', 'rejected'].map(s => (
//           <button
//             key={s}
//             onClick={() => setFilter(s)}
//             style={{
//               padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
//               fontWeight: 600, fontSize: '0.82rem',
//               background: filter === s ? 'var(--primary, #6366f1)' : 'var(--bg-secondary, #f1f5f9)',
//               color: filter === s ? '#fff' : 'var(--text-muted)',
//               transition: 'all 0.2s',
//             }}
//           >
//             {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
//           </button>
//         ))}
//       </div>

//       {/* Leave Cards */}
//       {loading ? (
//         <div className="loading-center"><div className="spinner" /></div>
//       ) : filtered.length === 0 ? (
//         <div className="card">
//           <div className="empty-state">
//             <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
//             </svg>
//             <h3>No Leave Applications</h3>
//             <p>You haven't applied for any {filter || ''} leaves yet</p>
//           </div>
//         </div>
//       ) : (
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
//           {filtered.map(l => {
//             const days = Math.ceil((new Date(l.toDate) - new Date(l.fromDate)) / (1000 * 60 * 60 * 24)) + 1;
//             return (
//               <div key={l.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
//                 <div style={{ flex: 1 }}>
//                   <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
//                     <StatusBadge status={l.status} />
//                     <span className="text-muted text-sm">
//                       Applied on {new Date(l.createdAt).toLocaleDateString()}
//                     </span>
//                   </div>
//                   <div style={{ fontWeight: 600, marginBottom: 4 }}>
//                     📅 {l.fromDate} → {l.toDate}
//                     <span style={{ marginLeft: 10, fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 400 }}>
//                       ({days} day{days > 1 ? 's' : ''})
//                     </span>
//                   </div>
//                   <div className="text-sm" style={{ marginBottom: l.adminRemark ? 6 : 0 }}>
//                     📝 {l.reason}
//                   </div>
//                   {l.adminRemark && (
//                     <div className="text-sm text-muted" style={{ marginTop: 4 }}>
//                       💬 Admin: {l.adminRemark}
//                     </div>
//                   )}
//                   {l.status === 'approved' && (
//                     <div style={{ marginTop: 8, fontSize: '0.78rem', color: '#166534', background: '#dcfce7', padding: '4px 12px', borderRadius: 6, display: 'inline-block' }}>
//                       ✅ Attendance marked as Present for these dates
//                     </div>
//                   )}
//                 </div>
//                 {/* Cancel button — only for pending */}
//                 {l.status === 'pending' && (
//                   <button className="btn btn-danger btn-sm" onClick={() => handleCancel(l.id)}>
//                     Cancel
//                   </button>
//                 )}
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {showModal && (
//         <ApplyModal
//           onClose={() => setShowModal(false)}
//           onSave={() => { setShowModal(false); fetchLeaves(); }}
//         />
//       )}
//     </div>
//   );
// };

// export default LeavesPage;


import React, { useState, useEffect } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    pending:  { background: '#fef9c3', color: '#854d0e' },
    approved: { background: '#dcfce7', color: '#166534' },
    rejected: { background: '#fee2e2', color: '#991b1b' },
  };
  const icons = { pending: '⏳', approved: '✅', rejected: '❌' };
  return (
    <span style={{ ...styles[status], padding: '3px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}>
      {icons[status]} {status}
    </span>
  );
};

// ─── Apply Day Leave Modal ────────────────────────────────────────────────────
const ApplyDayModal = ({ onClose, onSave }) => {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({ fromDate: today, toDate: today, reason: '' });
  const [loading, setLoading] = useState(false);

  const days = form.fromDate && form.toDate
    ? Math.ceil((new Date(form.toDate) - new Date(form.fromDate)) / (1000 * 60 * 60 * 24)) + 1
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (days < 1) return toast.error('To date must be on or after From date');
    setLoading(true);
    try {
      await API.post('/leaves', form);
      toast.success('Day leave application submitted!');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting leave');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h3>Apply for Day Leave</h3>
          <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">From Date *</label>
              <input type="date" className="form-input" value={form.fromDate} min={today} onChange={e => setForm({ ...form, fromDate: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">To Date *</label>
              <input type="date" className="form-input" value={form.toDate} min={form.fromDate || today} onChange={e => setForm({ ...form, toDate: e.target.value })} required />
            </div>
          </div>
          {days > 0 && (
            <div style={{ background: 'var(--bg-secondary, #f8fafc)', borderRadius: 8, padding: '8px 14px', marginBottom: 14, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              📅 Total: <strong>{days} day{days > 1 ? 's' : ''}</strong> · Approved by Admin
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Reason *</label>
            <textarea className="form-input" rows={4} placeholder="Briefly describe the reason..." value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} required style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Submitting...' : 'Submit Application'}</button>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Apply Lecture Leave Modal ────────────────────────────────────────────────
const ApplyLectureModal = ({ onClose, onSave }) => {
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState({ classId: '', reason: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get('/classes').then(r => setClasses(r.data.classes));
  }, []);

  const selectedClass = classes.find(c => String(c.id) === String(form.classId));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/leaves/lecture', form);
      toast.success('Lecture leave application submitted!');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting leave');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h3>Apply for Lecture Leave</h3>
          <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Class *</label>
            <select className="form-input" value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })} required>
              <option value="">-- Choose Class --</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.subject} {c.classDate ? `(${c.classDate})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Show selected class info */}
          {selectedClass && (
            <div style={{ background: 'var(--bg-secondary, #f8fafc)', borderRadius: 8, padding: '10px 14px', marginBottom: 14, fontSize: '0.85rem' }}>
              <div className="text-muted">📅 {selectedClass.classDate || 'No date'}</div>
              <div className="text-muted">🕐 {selectedClass.startTime || 'No time'}</div>
              <div className="text-muted" style={{ marginTop: 4 }}>
                ✅ Approved by: <strong>{selectedClass.teacher?.name || 'Class Teacher'}</strong>
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Reason *</label>
            <textarea className="form-input" rows={4} placeholder="Briefly describe the reason..." value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} required style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Submitting...' : 'Submit Application'}</button>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Main Leaves Page ─────────────────────────────────────────────────────────
const LeavesPage = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDayModal, setShowDayModal] = useState(false);
  const [showLectureModal, setShowLectureModal] = useState(false);
  const [filter, setFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState(''); // 'day' | 'lecture' | ''

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/leaves/my');
      setLeaves(data.leaves);
    } catch { toast.error('Failed to load leaves'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this leave application?')) return;
    try { await API.delete(`/leaves/${id}`); toast.success('Leave cancelled'); fetchLeaves(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const filtered = leaves.filter(l => {
    const statusMatch = filter ? l.status === filter : true;
    const typeMatch   = typeFilter ? l.leaveType === typeFilter : true;
    return statusMatch && typeMatch;
  });

  const stats = {
    total:    leaves.length,
    pending:  leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
  };

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left"><h2>My Leaves</h2><p>Apply and track your leave applications</p></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => setShowLectureModal(true)}>+ Lecture Leave</button>
          <button className="btn btn-primary" onClick={() => setShowDayModal(true)}>+ Day Leave</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px,1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total',    value: stats.total,    color: '#6366f1', bg: '#e0e7ff' },
          { label: 'Pending',  value: stats.pending,  color: '#854d0e', bg: '#fef9c3' },
          { label: 'Approved', value: stats.approved, color: '#166534', bg: '#dcfce7' },
          { label: 'Rejected', value: stats.rejected, color: '#991b1b', bg: '#fee2e2' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center', padding: '16px 12px' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {['', 'pending', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem', background: filter === s ? 'var(--primary, #6366f1)' : 'var(--bg-secondary, #f1f5f9)', color: filter === s ? '#fff' : 'var(--text-muted)', transition: 'all 0.2s' }}>
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
        <div style={{ width: 1, background: 'var(--border)', margin: '0 4px' }} />
        {[{ v: '', l: 'All Types' }, { v: 'day', l: '📅 Day' }, { v: 'lecture', l: '📚 Lecture' }].map(t => (
          <button key={t.v} onClick={() => setTypeFilter(t.v)} style={{ padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem', background: typeFilter === t.v ? '#0ea5e9' : 'var(--bg-secondary, #f1f5f9)', color: typeFilter === t.v ? '#fff' : 'var(--text-muted)', transition: 'all 0.2s' }}>
            {t.l}
          </button>
        ))}
      </div>

      {/* Leave Cards */}
      {loading ? <div className="loading-center"><div className="spinner" /></div>
      : filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <h3>No Leave Applications</h3>
            <p>You haven't applied for any {filter || ''} leaves yet</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(l => {
            const isLecture = l.leaveType === 'lecture';
            const days = (!isLecture && l.fromDate && l.toDate)
              ? Math.ceil((new Date(l.toDate) - new Date(l.fromDate)) / (1000 * 60 * 60 * 24)) + 1
              : 1;

            return (
              <div key={l.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                    <StatusBadge status={l.status} />
                    {/* ✅ Leave type badge */}
                    <span style={{ background: isLecture ? '#e0e7ff' : '#f0fdf4', color: isLecture ? '#3730a3' : '#166534', padding: '2px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700 }}>
                      {isLecture ? '📚 Lecture Leave' : '📅 Day Leave'}
                    </span>
                    <span className="text-muted text-sm">Applied on {new Date(l.createdAt).toLocaleDateString()}</span>
                  </div>

                  {/* Lecture leave: show class info */}
                  {isLecture && l.class && (
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      📚 {l.class.name} — {l.class.subject}
                      {l.class.classDate && <span className="text-muted" style={{ fontWeight: 400, marginLeft: 8 }}>({l.class.classDate})</span>}
                    </div>
                  )}

                  {/* Day leave: show date range */}
                  {!isLecture && (
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      📅 {l.fromDate} → {l.toDate}
                      <span style={{ marginLeft: 10, fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 400 }}>({days} day{days > 1 ? 's' : ''})</span>
                    </div>
                  )}

                  <div className="text-sm" style={{ marginBottom: l.adminRemark ? 6 : 0 }}>📝 {l.reason}</div>
                  {l.adminRemark && <div className="text-sm text-muted" style={{ marginTop: 4 }}>💬 {isLecture ? 'Teacher' : 'Admin'}: {l.adminRemark}</div>}

                  {l.status === 'approved' && (
                    <div style={{ marginTop: 8, fontSize: '0.78rem', color: '#166534', background: '#dcfce7', padding: '4px 12px', borderRadius: 6, display: 'inline-block' }}>
                      ✅ Attendance marked as {isLecture ? 'Excused' : 'Present'}
                    </div>
                  )}
                </div>
                {l.status === 'pending' && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleCancel(l.id)}>Cancel</button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showDayModal     && <ApplyDayModal     onClose={() => setShowDayModal(false)}     onSave={() => { setShowDayModal(false);     fetchLeaves(); }} />}
      {showLectureModal && <ApplyLectureModal onClose={() => setShowLectureModal(false)} onSave={() => { setShowLectureModal(false); fetchLeaves(); }} />}
    </div>
  );
};

export default LeavesPage;
