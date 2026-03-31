import React, { useState, useEffect } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    pending: { background: '#fef9c3', color: '#854d0e' },
    approved: { background: '#dcfce7', color: '#166534' },
    rejected: { background: '#fee2e2', color: '#991b1b' },
  };
  const icons = { pending: '⏳', approved: '✅', rejected: '❌' };
  return (
    <span style={{
      ...styles[status],
      padding: '3px 12px', borderRadius: 20,
      fontSize: '0.75rem', fontWeight: 700,
      textTransform: 'capitalize',
    }}>
      {icons[status]} {status}
    </span>
  );
};

// ─── Review Modal ─────────────────────────────────────────────────────────────
const ReviewModal = ({ leave, action, onClose, onDone }) => {
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await API.put(`/leaves/${leave.id}/${action}`, { adminRemark: remark });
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
          <h3 style={{ textTransform: 'capitalize' }}>{action} Leave</h3>
          <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
        </div>

        {/* Leave Summary */}
        <div style={{ background: 'var(--bg-secondary, #f8fafc)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>{leave.applicant?.name}
            <span style={{ fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.85rem' }}>
              ({leave.applicant?.role})
            </span>
          </div>
          <div className="text-sm text-muted" style={{ marginBottom: 4 }}>
            📅 {leave.fromDate} → {leave.toDate}
          </div>
          <div className="text-sm">📝 {leave.reason}</div>
        </div>

        <div className="form-group">
          <label className="form-label">Remark (optional)</label>
          <textarea
            className="form-input"
            rows={3}
            placeholder={action === 'approve' ? 'e.g. Get well soon' : 'e.g. Insufficient reason'}
            value={remark}
            onChange={e => setRemark(e.target.value)}
            style={{ resize: 'vertical' }}
          />
        </div>

        {/* {action === 'approve' && (
          <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: 8, fontSize: '0.82rem', marginBottom: 16 }}>
            ✅ Attendance will be automatically marked as <strong>Present</strong> for all leave dates.
          </div>
        )} */}
        {action === 'approve' && leave.applicant?.role === 'student' && (
          <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: 8, fontSize: '0.82rem', marginBottom: 16 }}>
            ✅ Attendance will be automatically marked as <strong>Present</strong> for all leave dates.
          </div>
        )}
        {action === 'approve' && leave.applicant?.role === 'teacher' && (
          <div style={{ background: '#e0e7ff', color: '#3730a3', padding: '10px 14px', borderRadius: 8, fontSize: '0.82rem', marginBottom: 16 }}>
            ℹ️ Leave will be approved. No attendance changes — teachers don't have attendance records.
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className={`btn ${action === 'approve' ? 'btn-success' : 'btn-danger'}`}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Processing...' : `Confirm ${action.charAt(0).toUpperCase() + action.slice(1)}`}
          </button>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

// ─── Admin Leaves Page ────────────────────────────────────────────────────────
const AdminLeavesPage = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [roleFilter, setRoleFilter] = useState('');
  const [reviewModal, setReviewModal] = useState(null); // { leave, action }

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (roleFilter) params.append('role', roleFilter);
      const { data } = await API.get(`/leaves?${params.toString()}`);
      setLeaves(data.leaves);
    } catch { toast.error('Failed to load leaves'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLeaves(); }, [statusFilter, roleFilter]);

  // Count badges
  const counts = leaves.reduce((acc, l) => {
    acc[l.status] = (acc[l.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left">
          <h2>Leave Requests</h2>
          <p>Manage student and teacher leave applications</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {['', 'pending', 'approved', 'rejected'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                style={{
                  padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
                  fontWeight: 600, fontSize: '0.82rem',
                  background: statusFilter === s ? 'var(--primary, #6366f1)' : 'var(--bg-secondary, #f1f5f9)',
                  color: statusFilter === s ? '#fff' : 'var(--text-muted)',
                  transition: 'all 0.2s',
                }}
              >
                {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                {s === 'pending' && counts.pending ? ` (${counts.pending})` : ''}
              </button>
            ))}
          </div>
          <select
            className="form-input"
            style={{ width: 160 }}
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Applicant</th>
                  <th>Role</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l, i) => {
                  const days = Math.ceil((new Date(l.toDate) - new Date(l.fromDate)) / (1000 * 60 * 60 * 24)) + 1;
                  return (
                    <tr key={l.id}>
                      <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{l.applicant?.name}</div>
                        <div className="text-muted text-sm">{l.applicant?.department || ''}</div>
                      </td>
                      <td>
                        <span style={{
                          background: l.applicant?.role === 'student' ? '#e0e7ff' : '#fce7f3',
                          color: l.applicant?.role === 'student' ? '#3730a3' : '#9d174d',
                          padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600,
                        }}>
                          {l.applicant?.role}
                        </span>
                      </td>
                      <td>{l.fromDate}</td>
                      <td>{l.toDate}</td>
                      <td style={{ fontWeight: 600 }}>{days}d</td>
                      <td style={{ maxWidth: 200 }}>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={l.reason}>
                          {l.reason}
                        </div>
                        {l.adminRemark && (
                          <div className="text-muted text-sm" title={l.adminRemark}>
                            💬 {l.adminRemark}
                          </div>
                        )}
                      </td>
                      <td><StatusBadge status={l.status} /></td>
                      <td>
                        {l.status === 'pending' ? (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => setReviewModal({ leave: l, action: 'approve' })}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => setReviewModal({ leave: l, action: 'reject' })}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted text-sm">
                            by {l.reviewer?.name || 'Admin'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {leaves.length === 0 && (
                  <tr><td colSpan={9}>
                    <div className="empty-state">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <h3>No Leave Requests</h3>
                      <p>No {statusFilter || ''} leave requests found</p>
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

export default AdminLeavesPage;