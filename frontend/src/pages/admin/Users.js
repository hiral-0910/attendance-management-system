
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

// // ─── Add / Edit User Modal ────────────────────────────────────────────────────
// const UserModal = ({ user, role, onClose, onSave }) => {
//   const [form, setForm] = useState(user ? {
//     ...user,
//     semester: user.semester ?? '',
//     department: user.department ?? '',
//   } : {
//     name: '', email: '', password: '', phone: '',
//     department: '', employeeId: '', studentId: '',
//     semester: '',
//   });
//   const [loading, setLoading] = useState(false);

//   const currentRole = user ? user.role : role;

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const cleanForm = {
//         ...form,
//         semester: currentRole === 'student' ? Number(form.semester) : null
//       };
//       if (user) {
//         await API.put(`/users/${user.id}`, cleanForm);
//         toast.success('User updated');
//       } else {
//         await API.post('/users', { ...cleanForm, role });
//         toast.success(`${role.charAt(0).toUpperCase() + role.slice(1)} added`);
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
//       <div className="modal">
//         <div className="modal-header">
//           <h3>{user ? 'Edit User' : `Add ${role?.charAt(0).toUpperCase() + role?.slice(1)}`}</h3>
//           <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
//         </div>
//         <form onSubmit={handleSubmit}>
//           <div className="grid-2">
//             <div className="form-group">
//               <label className="form-label">Full Name *</label>
//               <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
//             </div>
//             <div className="form-group">
//               <label className="form-label">Email *</label>
//               <input type="email" className="form-input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
//             </div>
//           </div>
//           {!user && (
//             <div className="form-group">
//               <label className="form-label">Password *</label>
//               <input type="password" className="form-input" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
//             </div>
//           )}
//           <div className="grid-2">
//             <div className="form-group">
//               <label className="form-label">Phone</label>
//               <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
//             </div>
//             <div className="form-group">
//               <label className="form-label">Department</label>
//               <select className="form-input" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
//                 <option value="">-- Select Department --</option>
//                 {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
//               </select>
//             </div>
//           </div>
//           {currentRole === 'teacher' && (
//             <div className="form-group">
//               <label className="form-label">Employee ID</label>
//               <input className="form-input" value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })} />
//             </div>
//           )}
//           {currentRole === 'student' && (
//             <div className="grid-2">
//               <div className="form-group">
//                 <label className="form-label">Student ID / Roll No</label>
//                 <input className="form-input" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} />
//               </div>
//               <div className="form-group">
//                 <label className="form-label">Semester *</label>
//                 <select className="form-input" value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })} required>
//                   <option value="">-- Select Semester --</option>
//                   {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
//                 </select>
//               </div>
//             </div>
//           )}
//           <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
//             <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
//             <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// // ─── Users Page ───────────────────────────────────────────────────────────────
// const UsersPage = ({ role }) => {
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState('');
//   const [modal, setModal] = useState(null);

//   // ✅ NEW: Filter states
//   const [filterDept, setFilterDept] = useState('');
//   const [filterSem, setFilterSem] = useState('');  // only for students

//   const fetchUsers = async () => {
//     setLoading(true);
//     try {
//       const { data } = await API.get(`/users?role=${role}&search=${search}`);
//       setUsers(data.users);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => { fetchUsers(); }, [role, search]);

//   // ✅ Client-side filtering by department + semester
//   const filteredUsers = users.filter(u => {
//     const deptMatch = filterDept ? u.department === filterDept : true;
//     const semMatch  = (role === 'student' && filterSem)
//       ? String(u.semester) === String(filterSem)
//       : true;
//     return deptMatch && semMatch;
//   });

//   const handleDelete = async (id) => {
//     if (!window.confirm('Deactivate this user?')) return;
//     try {
//       await API.delete(`/users/${id}`);
//       toast.success('User deactivated');
//       fetchUsers();
//     } catch { toast.error('Error'); }
//   };

//   const label = role === 'teacher' ? 'Teachers' : 'Students';

//   // ✅ Active filter count for hint
//   const activeFilters = [filterDept, filterSem].filter(Boolean).length;

//   return (
//     <div>
//       <div className="topbar">
//         <div className="topbar-left">
//           <h2>{label}</h2>
//           <p>Manage all {label.toLowerCase()} in the system</p>
//         </div>
//         <button className="btn btn-primary" onClick={() => setModal('add')}>
//           + Add {role.charAt(0).toUpperCase() + role.slice(1)}
//         </button>
//       </div>

//       <div className="card">
//         <div className="filters-row" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>

//           {/* Search */}
//           <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
//             <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//             </svg>
//             <input
//               className="form-input"
//               placeholder={`Search ${label}...`}
//               value={search}
//               onChange={e => setSearch(e.target.value)}
//             />
//           </div>

//           {/* ✅ Department filter — for both students and teachers */}
//           <select
//             className="form-input"
//             style={{ width: 200 }}
//             value={filterDept}
//             onChange={e => setFilterDept(e.target.value)}
//           >
//             <option value="">All Departments</option>
//             {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
//           </select>

//           {/* ✅ Semester filter — only for students */}
//           {role === 'student' && (
//             <select
//               className="form-input"
//               style={{ width: 160 }}
//               value={filterSem}
//               onChange={e => setFilterSem(e.target.value)}
//             >
//               <option value="">All Semesters</option>
//               {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
//             </select>
//           )}

//           {/* ✅ Clear filters button — only shows when filter is active */}
//           {activeFilters > 0 && (
//             <button
//               className="btn btn-outline btn-sm"
//               onClick={() => { setFilterDept(''); setFilterSem(''); }}
//             >
//               ✕ Clear Filters
//             </button>
//           )}
//         </div>

//         {/* ✅ Result count hint */}
//         {activeFilters > 0 && (
//           <div style={{ marginBottom: 12, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
//             Showing <strong>{filteredUsers.length}</strong> of <strong>{users.length}</strong> {label.toLowerCase()}
//             {filterDept && ` · ${filterDept}`}
//             {filterSem && ` · Semester ${filterSem}`}
//           </div>
//         )}

//         {loading ? (
//           <div className="loading-center"><div className="spinner" /></div>
//         ) : (
//           <div className="table-container">
//             <table className="table">
//               <thead>
//                 <tr>
//                   <th>#</th>
//                   <th>Name</th>
//                   <th>Email</th>
//                   <th>{role === 'teacher' ? 'Emp ID' : 'Roll No'}</th>
//                   <th>Department</th>
//                   {role === 'student' && <th>Semester</th>}
//                   <th>Phone</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredUsers.map((u, i) => (
//                   <tr key={u.id}>
//                     <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
//                     <td>
//                       <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
//                         <div className="avatar" style={{ width: 32, height: 32, fontSize: '0.78rem' }}>
//                           {u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
//                         </div>
//                         <span style={{ fontWeight: 600 }}>{u.name}</span>
//                       </div>
//                     </td>
//                     <td className="text-muted">{u.email}</td>
//                     <td>{role === 'teacher' ? u.employeeId || '-' : u.studentId || '-'}</td>
//                     <td>{u.department || '-'}</td>
//                     {role === 'student' && (
//                       <td>
//                         {u.semester
//                           ? <span style={{ background: 'var(--success-light, #dcfce7)', color: 'var(--success, #16a34a)', padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600 }}>
//                               Sem {u.semester}
//                             </span>
//                           : <span className="text-muted">-</span>
//                         }
//                       </td>
//                     )}
//                     <td>{u.phone || '-'}</td>
//                     <td>
//                       <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
//                         {u.isActive ? 'Active' : 'Inactive'}
//                       </span>
//                     </td>
//                     <td>
//                       <div style={{ display: 'flex', gap: 6 }}>
//                         <button className="btn btn-outline btn-sm" onClick={() => setModal(u)}>Edit</button>
//                         <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>Remove</button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//                 {filteredUsers.length === 0 && (
//                   <tr>
//                     <td colSpan={role === 'student' ? 9 : 8}>
//                       <div className="empty-state">
//                         <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1z" />
//                         </svg>
//                         <h3>No {label} Found</h3>
//                         <p>{activeFilters > 0 ? 'Try changing your filters' : `Add your first ${role} to get started`}</p>
//                       </div>
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>

//       {modal && (
//         <UserModal
//           user={modal !== 'add' ? modal : null}
//           role={modal !== 'add' ? modal.role : role}
//           onClose={() => setModal(null)}
//           onSave={() => { setModal(null); fetchUsers(); }}
//         />
//       )}
//     </div>
//   );
// };

// export default UsersPage;



import React, { useState, useEffect } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';

const DEPARTMENTS = [
  'Information Technology', 'Computer Science', 'Electronics',
  'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Other',
];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// ✅ Reusable Avatar component — shows profile pic if uploaded, else initials
const Avatar = ({ user, size = 32 }) => {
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

// ─── Add / Edit User Modal ────────────────────────────────────────────────────
const UserModal = ({ user, role, onClose, onSave }) => {
  const [form, setForm] = useState(user ? {
    ...user,
    semester:   user.semester   ?? '',
    department: user.department ?? '',
  } : {
    name: '', email: '', password: '', phone: '',
    department: '', employeeId: '', studentId: '', semester: '',
  });
  const [loading, setLoading] = useState(false);

  const currentRole = user ? user.role : role;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const cleanForm = { ...form, semester: currentRole === 'student' ? Number(form.semester) : null };
      if (user) {
        await API.put(`/users/${user.id}`, cleanForm);
        toast.success('User updated');
      } else {
        await API.post('/users', { ...cleanForm, role });
        toast.success(`${role.charAt(0).toUpperCase() + role.slice(1)} added`);
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{user ? 'Edit User' : `Add ${role?.charAt(0).toUpperCase() + role?.slice(1)}`}</h3>
          <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" className="form-input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
          </div>
          {!user && (
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input type="password" className="form-input" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
            </div>
          )}
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-input" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                <option value="">-- Select Department --</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          {currentRole === 'teacher' && (
            <div className="form-group">
              <label className="form-label">Employee ID</label>
              <input className="form-input" value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })} />
            </div>
          )}
          {currentRole === 'student' && (
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Student ID / Roll No</label>
                <input className="form-input" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Semester *</label>
                <select className="form-input" value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })} required>
                  <option value="">-- Select Semester --</option>
                  {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Users Page ───────────────────────────────────────────────────────────────
const UsersPage = ({ role }) => {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [modal, setModal]     = useState(null);
  const [filterDept, setFilterDept] = useState('');
  const [filterSem, setFilterSem]   = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/users?role=${role}&search=${search}`);
      setUsers(data.users);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [role, search]);

  const filteredUsers = users.filter(u => {
    const deptMatch = filterDept ? u.department === filterDept : true;
    const semMatch  = (role === 'student' && filterSem) ? String(u.semester) === String(filterSem) : true;
    return deptMatch && semMatch;
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this user?')) return;
    try { await API.delete(`/users/${id}`); toast.success('User deactivated'); fetchUsers(); }
    catch { toast.error('Error'); }
  };

  const label = role === 'teacher' ? 'Teachers' : 'Students';
  const activeFilters = [filterDept, filterSem].filter(Boolean).length;

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left"><h2>{label}</h2><p>Manage all {label.toLowerCase()} in the system</p></div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>+ Add {role.charAt(0).toUpperCase() + role.slice(1)}</button>
      </div>

      <div className="card">
        <div className="filters-row" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
          <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input className="form-input" placeholder={`Search ${label}...`} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-input" style={{ width: 200 }} value={filterDept} onChange={e => setFilterDept(e.target.value)}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {role === 'student' && (
            <select className="form-input" style={{ width: 160 }} value={filterSem} onChange={e => setFilterSem(e.target.value)}>
              <option value="">All Semesters</option>
              {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          )}
          {activeFilters > 0 && (
            <button className="btn btn-outline btn-sm" onClick={() => { setFilterDept(''); setFilterSem(''); }}>✕ Clear Filters</button>
          )}
        </div>

        {activeFilters > 0 && (
          <div style={{ marginBottom: 12, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Showing <strong>{filteredUsers.length}</strong> of <strong>{users.length}</strong> {label.toLowerCase()}
            {filterDept && ` · ${filterDept}`}{filterSem && ` · Semester ${filterSem}`}
          </div>
        )}

        {loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>{role === 'teacher' ? 'Emp ID' : 'Roll No'}</th>
                  <th>Department</th>
                  {role === 'student' && <th>Semester</th>}
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u, i) => (
                  <tr key={u.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td>
                      {/* ✅ Avatar shows profile pic if uploaded */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar user={u} size={34} />
                        <span style={{ fontWeight: 600 }}>{u.name}</span>
                      </div>
                    </td>
                    <td className="text-muted">{u.email}</td>
                    <td>{role === 'teacher' ? u.employeeId || '-' : u.studentId || '-'}</td>
                    <td>{u.department || '-'}</td>
                    {role === 'student' && (
                      <td>
                        {u.semester
                          ? <span style={{ background: 'var(--success-light, #dcfce7)', color: 'var(--success, #16a34a)', padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600 }}>Sem {u.semester}</span>
                          : <span className="text-muted">-</span>
                        }
                      </td>
                    )}
                    <td>{u.phone || '-'}</td>
                    <td><span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => setModal(u)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={role === 'student' ? 9 : 8}>
                    <div className="empty-state">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1z" /></svg>
                      <h3>No {label} Found</h3>
                      <p>{activeFilters > 0 ? 'Try changing your filters' : `Add your first ${role} to get started`}</p>
                    </div>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <UserModal
          user={modal !== 'add' ? modal : null}
          role={modal !== 'add' ? modal.role : role}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); fetchUsers(); }}
        />
      )}
    </div>
  );
};

export default UsersPage;