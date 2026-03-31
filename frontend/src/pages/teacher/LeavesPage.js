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
//     <span style={{ ...styles[status], padding: '3px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}>
//       {icons[status]} {status}
//     </span>
//   );
// };

// // ─── Review Modal ─────────────────────────────────────────────────────────────
// const ReviewModal = ({ leave, action, onClose, onDone }) => {
//   const [remark, setRemark] = useState('');
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async () => {
//     setLoading(true);
//     try {
//       const endpoint = action === 'approve'
//         ? `/leaves/${leave.id}/approve-lecture`
//         : `/leaves/${leave.id}/reject-lecture`;
//       await API.put(endpoint, { remark });
//       toast.success(`Lecture leave ${action}d successfully`);
//       onDone();
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Error');
//     } finally { setLoading(false); }
//   };

//   return (
//     <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
//       <div className="modal" style={{ maxWidth: 480 }}>
//         <div className="modal-header">
//           <h3 style={{ textTransform: 'capitalize' }}>{action} Lecture Leave</h3>
//           <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
//         </div>

//         {/* Leave summary */}
//         <div style={{ background: 'var(--bg-secondary, #f8fafc)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
//           <div style={{ fontWeight: 700, marginBottom: 6 }}>
//             {leave.applicant?.name}
//             <span style={{ fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.85rem' }}>
//               ({leave.applicant?.studentId || leave.applicant?.email})
//             </span>
//           </div>
//           <div className="text-sm text-muted" style={{ marginBottom: 4 }}>
//             📚 {leave.class?.name} — {leave.class?.subject}
//           </div>
//           {leave.class?.classDate && (
//             <div className="text-sm text-muted" style={{ marginBottom: 4 }}>
//               📅 {leave.class.classDate}
//               {leave.class.startTime && ` · 🕐 ${leave.class.startTime}`}
//             </div>
//           )}
//           <div className="text-sm">📝 {leave.reason}</div>
//         </div>

//         <div className="form-group">
//           <label className="form-label">Remark (optional)</label>
//           <textarea
//             className="form-input" rows={3}
//             placeholder={action === 'approve' ? 'e.g. Approved, get well soon' : 'e.g. Insufficient reason provided'}
//             value={remark}
//             onChange={e => setRemark(e.target.value)}
//             style={{ resize: 'vertical' }}
//           />
//         </div>

//         {action === 'approve' && (
//           <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: 8, fontSize: '0.82rem', marginBottom: 16 }}>
//             ✅ Attendance will be automatically marked as <strong>Excused</strong> for this class.
//           </div>
//         )}

//         <div style={{ display: 'flex', gap: 10 }}>
//           <button
//             className={`btn ${action === 'approve' ? 'btn-success' : 'btn-danger'}`}
//             onClick={handleSubmit}
//             disabled={loading}
//           >
//             {loading ? 'Processing...' : `Confirm ${action.charAt(0).toUpperCase() + action.slice(1)}`}
//           </button>
//           <button className="btn btn-outline" onClick={onClose}>Cancel</button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ─── Teacher Lecture Leaves Page ──────────────────────────────────────────────
// const TeacherLeavesPage = () => {
//   const [leaves, setLeaves]       = useState([]);
//   const [loading, setLoading]     = useState(true);
//   const [statusFilter, setStatusFilter] = useState('pending');
//   const [reviewModal, setReviewModal]   = useState(null); // { leave, action }

//   const fetchLeaves = async () => {
//     setLoading(true);
//     try {
//       const params = statusFilter ? `?status=${statusFilter}` : '';
//       const { data } = await API.get(`/leaves/lecture${params}`);
//       setLeaves(data.leaves);
//     } catch { toast.error('Failed to load leave requests'); }
//     finally { setLoading(false); }
//   };

//   useEffect(() => { fetchLeaves(); }, [statusFilter]);

//   const pendingCount = leaves.filter(l => l.status === 'pending').length;

//   return (
//     <div>
//       <div className="topbar">
//         <div className="topbar-left">
//           <h2>Lecture Leave Requests</h2>
//           <p>Approve or reject student lecture leave applications</p>
//         </div>
//         {pendingCount > 0 && (
//           <span style={{ background: '#fee2e2', color: '#991b1b', padding: '6px 16px', borderRadius: 20, fontWeight: 700, fontSize: '0.85rem' }}>
//             {pendingCount} Pending
//           </span>
//         )}
//       </div>

//       {/* Status filter tabs */}
//       <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
//         {['', 'pending', 'approved', 'rejected'].map(s => (
//           <button
//             key={s}
//             onClick={() => setStatusFilter(s)}
//             style={{
//               padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
//               fontWeight: 600, fontSize: '0.82rem',
//               background: statusFilter === s ? 'var(--primary, #6366f1)' : 'var(--bg-secondary, #f1f5f9)',
//               color: statusFilter === s ? '#fff' : 'var(--text-muted)',
//               transition: 'all 0.2s',
//             }}
//           >
//             {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
//           </button>
//         ))}
//       </div>

//       {/* Leaves table */}
//       <div className="card">
//         {loading ? <div className="loading-center"><div className="spinner" /></div> : (
//           <div className="table-container">
//             <table className="table">
//               <thead>
//                 <tr>
//                   <th>Student</th>
//                   <th>Class</th>
//                   <th>Date</th>
//                   <th>Reason</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {leaves.map(l => (
//                   <tr key={l.id}>
//                     <td>
//                       <div style={{ fontWeight: 600 }}>{l.applicant?.name}</div>
//                       <div className="text-muted text-sm">{l.applicant?.studentId || l.applicant?.email}</div>
//                       {l.applicant?.semester && <div className="text-muted text-sm">Sem {l.applicant.semester}</div>}
//                     </td>
//                     <td>
//                       <div style={{ fontWeight: 600 }}>{l.class?.name}</div>
//                       <div className="text-muted text-sm">{l.class?.subject}</div>
//                     </td>
//                     <td>
//                       <div className="text-sm">{l.class?.classDate || '—'}</div>
//                       {l.class?.startTime && <div className="text-muted text-sm">🕐 {l.class.startTime}</div>}
//                     </td>
//                     <td style={{ maxWidth: 200 }}>
//                       <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={l.reason}>
//                         {l.reason}
//                       </div>
//                       {l.adminRemark && <div className="text-muted text-sm">💬 {l.adminRemark}</div>}
//                     </td>
//                     <td><StatusBadge status={l.status} /></td>
//                     <td>
//                       {l.status === 'pending' ? (
//                         <div style={{ display: 'flex', gap: 6 }}>
//                           <button className="btn btn-success btn-sm" onClick={() => setReviewModal({ leave: l, action: 'approve' })}>Approve</button>
//                           <button className="btn btn-danger btn-sm"  onClick={() => setReviewModal({ leave: l, action: 'reject'  })}>Reject</button>
//                         </div>
//                       ) : (
//                         <span className="text-muted text-sm">by {l.reviewer?.name || 'You'}</span>
//                       )}
//                     </td>
//                   </tr>
//                 ))}
//                 {leaves.length === 0 && (
//                   <tr><td colSpan={6}>
//                     <div className="empty-state">
//                       <h3>No Leave Requests</h3>
//                       <p>No {statusFilter || ''} lecture leave requests found</p>
//                     </div>
//                   </td></tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>

//       {reviewModal && (
//         <ReviewModal
//           leave={reviewModal.leave}
//           action={reviewModal.action}
//           onClose={() => setReviewModal(null)}
//           onDone={() => { setReviewModal(null); fetchLeaves(); }}
//         />
//       )}
//     </div>
//   );
// };

// export default TeacherLeavesPage;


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

// ─── Review Modal (for approving/rejecting student lecture leaves) ─────────────
const ReviewModal = ({ leave, action, onClose, onDone }) => {
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const endpoint = action === 'approve'
        ? `/leaves/${leave.id}/approve-lecture`
        : `/leaves/${leave.id}/reject-lecture`;
      await API.put(endpoint, { remark });
      toast.success(`Leave ${action}d successfully`);
      onDone();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h3 style={{ textTransform: 'capitalize' }}>{action} Lecture Leave</h3>
          <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
        </div>
        <div style={{ background: 'var(--bg-secondary, #f8fafc)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>
            {leave.applicant?.name}
            <span style={{ fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.85rem' }}>
              ({leave.applicant?.studentId || leave.applicant?.email})
            </span>
          </div>
          <div className="text-sm text-muted" style={{ marginBottom: 4 }}>📚 {leave.class?.name} — {leave.class?.subject}</div>
          {leave.class?.classDate && <div className="text-sm text-muted" style={{ marginBottom: 4 }}>📅 {leave.class.classDate} {leave.class.startTime && `· 🕐 ${leave.class.startTime}`}</div>}
          <div className="text-sm">📝 {leave.reason}</div>
        </div>
        <div className="form-group">
          <label className="form-label">Remark (optional)</label>
          <textarea className="form-input" rows={3}
            placeholder={action === 'approve' ? 'e.g. Approved, get well soon' : 'e.g. Insufficient reason'}
            value={remark} onChange={e => setRemark(e.target.value)} style={{ resize: 'vertical' }}
          />
        </div>
        {action === 'approve' && (
          <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: 8, fontSize: '0.82rem', marginBottom: 16 }}>
            ✅ Attendance will be automatically marked as <strong>Excused</strong> for this class.
          </div>
        )}
        <div style={{ display: 'flex', gap: 10 }}>
          <button className={`btn ${action === 'approve' ? 'btn-success' : 'btn-danger'}`} onClick={handleSubmit} disabled={loading}>
            {loading ? 'Processing...' : `Confirm ${action.charAt(0).toUpperCase() + action.slice(1)}`}
          </button>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

// ─── Apply My Leave Modal (teacher applies for own day leave) ─────────────────
const ApplyMyLeaveModal = ({ onClose, onSave }) => {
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
      await API.post('/leaves', { ...form });
      toast.success('Leave application submitted! Admin will review it.');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting leave');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h3>Apply for Leave</h3>
          <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
        </div>
        <div style={{ background: '#e0e7ff', color: '#3730a3', padding: '8px 14px', borderRadius: 8, fontSize: '0.82rem', marginBottom: 16 }}>
          ℹ️ Your leave will be reviewed and approved by the <strong>Admin</strong>.
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">From Date *</label>
              <input type="date" className="form-input" value={form.fromDate} min={today}
                onChange={e => setForm({ ...form, fromDate: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">To Date *</label>
              <input type="date" className="form-input" value={form.toDate} min={form.fromDate || today}
                onChange={e => setForm({ ...form, toDate: e.target.value })} required />
            </div>
          </div>
          {days > 0 && (
            <div style={{ background: 'var(--bg-secondary, #f8fafc)', borderRadius: 8, padding: '8px 14px', marginBottom: 14, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              📅 Total: <strong>{days} day{days > 1 ? 's' : ''}</strong>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Reason *</label>
            <textarea className="form-input" rows={4} placeholder="Briefly describe the reason for your leave..."
              value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} required style={{ resize: 'vertical' }} />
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

// ─── Tab 1: Student Leave Requests ───────────────────────────────────────────
const StudentRequestsTab = () => {
  const [leaves, setLeaves]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [reviewModal, setReviewModal]   = useState(null);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      const { data } = await API.get(`/leaves/lecture${params}`);
      setLeaves(data.leaves);
    } catch { toast.error('Failed to load leave requests'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLeaves(); }, [statusFilter]);

  return (
    <div>
      {/* Status filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['', 'pending', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)} style={{
            padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
            fontWeight: 600, fontSize: '0.82rem',
            background: statusFilter === s ? 'var(--primary, #6366f1)' : 'var(--bg-secondary, #f1f5f9)',
            color: statusFilter === s ? '#fff' : 'var(--text-muted)', transition: 'all 0.2s',
          }}>
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map(l => (
                  <tr key={l.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{l.applicant?.name}</div>
                      <div className="text-muted text-sm">{l.applicant?.studentId || l.applicant?.email}</div>
                      {l.applicant?.semester && <div className="text-muted text-sm">Sem {l.applicant.semester}</div>}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{l.class?.name}</div>
                      <div className="text-muted text-sm">{l.class?.subject}</div>
                    </td>
                    <td>
                      <div className="text-sm">{l.class?.classDate || '—'}</div>
                      {l.class?.startTime && <div className="text-muted text-sm">🕐 {l.class.startTime}</div>}
                    </td>
                    <td style={{ maxWidth: 180 }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={l.reason}>{l.reason}</div>
                      {l.adminRemark && <div className="text-muted text-sm">💬 {l.adminRemark}</div>}
                    </td>
                    <td><StatusBadge status={l.status} /></td>
                    <td>
                      {l.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" onClick={() => setReviewModal({ leave: l, action: 'approve' })}>Approve</button>
                          <button className="btn btn-danger btn-sm"  onClick={() => setReviewModal({ leave: l, action: 'reject'  })}>Reject</button>
                        </div>
                      ) : (
                        <span className="text-muted text-sm">by {l.reviewer?.name || 'You'}</span>
                      )}
                    </td>
                  </tr>
                ))}
                {leaves.length === 0 && (
                  <tr><td colSpan={6}>
                    <div className="empty-state">
                      <h3>No Leave Requests</h3>
                      <p>No {statusFilter || ''} lecture leave requests found</p>
                    </div>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {reviewModal && (
        <ReviewModal
          leave={reviewModal.leave}
          action={reviewModal.action}
          onClose={() => setReviewModal(null)}
          onDone={() => { setReviewModal(null); fetchLeaves(); }}
        />
      )}
    </div>
  );
};

// ─── Tab 2: My Own Leaves ─────────────────────────────────────────────────────
const MyLeavesTab = () => {
  const [leaves, setLeaves]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter]   = useState('');

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/leaves/my');
      // Teacher only has day leaves
      setLeaves(data.leaves.filter(l => l.leaveType === 'day'));
    } catch { toast.error('Failed to load leaves'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this leave application?')) return;
    try { await API.delete(`/leaves/${id}`); toast.success('Leave cancelled'); fetchLeaves(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const filtered = filter ? leaves.filter(l => l.status === filter) : leaves;

  const stats = {
    total:    leaves.length,
    pending:  leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
  };

  return (
    <div>
      {/* Stats + Apply button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          {[
            { label: 'Total',    value: stats.total,    color: '#6366f1' },
            { label: 'Pending',  value: stats.pending,  color: '#854d0e' },
            { label: 'Approved', value: stats.approved, color: '#166534' },
            { label: 'Rejected', value: stats.rejected, color: '#991b1b' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center', minWidth: 60 }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Apply for Leave</button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['', 'pending', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
            fontWeight: 600, fontSize: '0.82rem',
            background: filter === s ? 'var(--primary, #6366f1)' : 'var(--bg-secondary, #f1f5f9)',
            color: filter === s ? '#fff' : 'var(--text-muted)', transition: 'all 0.2s',
          }}>
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* Leave list */}
      {loading ? <div className="loading-center"><div className="spinner" /></div>
      : filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <h3>No Leave Applications</h3>
            <p>Click "+ Apply for Leave" to submit a leave request to admin</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(l => {
            const days = l.fromDate && l.toDate
              ? Math.ceil((new Date(l.toDate) - new Date(l.fromDate)) / (1000 * 60 * 60 * 24)) + 1
              : 1;
            return (
              <div key={l.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                    <StatusBadge status={l.status} />
                    <span className="text-muted text-sm">Applied on {new Date(l.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>
                    📅 {l.fromDate} → {l.toDate}
                    <span style={{ marginLeft: 10, fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 400 }}>({days} day{days > 1 ? 's' : ''})</span>
                  </div>
                  <div className="text-sm" style={{ marginBottom: l.adminRemark ? 6 : 0 }}>📝 {l.reason}</div>
                  {l.adminRemark && <div className="text-sm text-muted" style={{ marginTop: 4 }}>💬 Admin: {l.adminRemark}</div>}
                  {l.status === 'approved' && (
                    <div style={{ marginTop: 8, fontSize: '0.78rem', color: '#166534', background: '#dcfce7', padding: '4px 12px', borderRadius: 6, display: 'inline-block' }}>
                      ✅ Leave approved by Admin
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

      {showModal && <ApplyMyLeaveModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchLeaves(); }} />}
    </div>
  );
};

// ─── Main Teacher Leaves Page with Tabs ───────────────────────────────────────
const TeacherLeavesPage = () => {
  const [activeTab, setActiveTab] = useState('requests');
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    API.get('/leaves/lecture?status=pending')
      .then(r => setPendingCount(r.data.leaves?.length || 0))
      .catch(() => {});
  }, []);

  const tabs = [
    { key: 'requests', label: '📋 Student Requests', badge: pendingCount },
    { key: 'myleaves', label: '🏖️ My Leaves' },
  ];

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left">
          <h2>Leaves</h2>
          <p>Manage student leave requests and your own leaves</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '2px solid var(--border)', paddingBottom: 0 }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '10px 20px', border: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.9rem', borderRadius: '8px 8px 0 0',
              background: activeTab === tab.key ? 'var(--primary, #6366f1)' : 'transparent',
              color: activeTab === tab.key ? '#fff' : 'var(--text-muted)',
              borderBottom: activeTab === tab.key ? '2px solid var(--primary, #6366f1)' : '2px solid transparent',
              marginBottom: -2, display: 'flex', alignItems: 'center', gap: 8,
              transition: 'all 0.2s',
            }}
          >
            {tab.label}
            {tab.badge > 0 && (
              <span style={{ background: '#ef4444', color: '#fff', borderRadius: '50%', width: 18, height: 18, fontSize: '0.65rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'requests' ? <StudentRequestsTab /> : <MyLeavesTab />}
    </div>
  );
};

export default TeacherLeavesPage;
