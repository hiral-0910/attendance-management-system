
// import React, { useState, useEffect } from 'react';
// import { NavLink, useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import API from '../utils/api';

// const icons = {
//   dashboard:  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
//   users:      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
//   classes:    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
//   attendance: <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>,
//   report:     <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
//   logout:     <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
//   teacher:    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
//   my:         <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
//   leave:      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>,
// };

// const Sidebar = ({ onProfileClick }) => {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();

//   // ✅ Pending lecture leave count for teacher badge
//   const [pendingCount, setPendingCount] = useState(0);

//   useEffect(() => {
//     if (user?.role === 'teacher') {
//       API.get('/leaves/lecture?status=pending')
//         .then(r => setPendingCount(r.data.leaves?.length || 0))
//         .catch(() => {});
//     }
//   }, [user]);

//   const adminNav = [
//     { to: '/admin',            label: 'Dashboard',      icon: 'dashboard'  },
//     { to: '/admin/teachers',   label: 'Teachers',       icon: 'teacher'    },
//     { to: '/admin/students',   label: 'Students',       icon: 'users'      },
//     { to: '/admin/classes',    label: 'Classes',        icon: 'classes'    },
//     { to: '/admin/attendance', label: 'Attendance',     icon: 'attendance' },
//     { to: '/admin/reports',    label: 'Reports',        icon: 'report'     },
//     { to: '/admin/leaves',     label: 'Leave Requests', icon: 'leave'      },
//   ];

//   const teacherNav = [
//     { to: '/teacher',            label: 'Dashboard',        icon: 'dashboard'  },
//     { to: '/teacher/classes',    label: 'My Classes',       icon: 'classes'    },
//     { to: '/teacher/attendance', label: 'Mark Attendance',  icon: 'attendance' },
//     { to: '/teacher/reports',    label: 'Reports & PDF',    icon: 'report'     },
//     // ✅ Changed from "My Leaves" to "Leave Requests" for teacher
//     { to: '/teacher/leaves',     label: 'Leave Requests',   icon: 'leave', badge: pendingCount },
//   ];

//   const studentNav = [
//     { to: '/student',            label: 'Dashboard',    icon: 'dashboard'  },
//     { to: '/student/classes',    label: 'My Classes',   icon: 'classes'    },
//     { to: '/student/attendance', label: 'My Attendance',icon: 'my'         },
//     { to: '/student/leaves',     label: 'My Leaves',    icon: 'leave'      },
//   ];

//   const navItems = user?.role === 'admin' ? adminNav : user?.role === 'teacher' ? teacherNav : studentNav;

//   const handleLogout = () => { logout(); navigate('/login'); };
//   const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

//   const avatarUrl = user?.avatar
//     ? `http://localhost:5000${user.avatar.split('?')[0]}?t=${Date.now()}`
//     : null;

//   return (
//     <aside className="sidebar">
//       <div className="sidebar-logo">
//         <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
//           <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🎓</div>
//           <div><h2>AttendX</h2><span>Management System</span></div>
//         </div>
//       </div>

//       <nav className="sidebar-nav">
//         <div className="nav-section-label">Navigation</div>
//         {navItems.map(item => (
//           <NavLink
//             key={item.to}
//             to={item.to}
//             end={item.to === '/admin' || item.to === '/teacher' || item.to === '/student'}
//             className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
//           >
//             {icons[item.icon]}
//             <span style={{ flex: 1 }}>{item.label}</span>
//             {/* ✅ Pending badge for teacher leave requests */}
//             {item.badge > 0 && (
//               <span style={{
//                 background: '#ef4444', color: '#fff',
//                 borderRadius: '50%', width: 18, height: 18,
//                 fontSize: '0.65rem', fontWeight: 700,
//                 display: 'flex', alignItems: 'center', justifyContent: 'center',
//                 flexShrink: 0,
//               }}>
//                 {item.badge}
//               </span>
//             )}
//           </NavLink>
//         ))}
//       </nav>

//       <div className="sidebar-footer">
//         <div
//           onClick={onProfileClick}
//           title="Click to view profile"
//           style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px', marginBottom: 10, cursor: 'pointer', borderRadius: 10, transition: 'background 0.2s' }}
//           onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
//           onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
//         >
//           <div style={{ width: 34, height: 34, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
//             {avatarUrl
//               ? <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
//               : initials
//             }
//           </div>
//           <div style={{ flex: 1, minWidth: 0 }}>
//             <div style={{ fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
//             <div className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'capitalize' }}>{user?.role}</div>
//           </div>
//           <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', opacity: 0.5 }}>✎</span>
//         </div>

//         <button className="nav-item" style={{ color: '#f87171' }} onClick={handleLogout}>
//           {icons.logout} Logout
//         </button>
//       </div>
//     </aside>
//   );
// };

// export default Sidebar;




import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const icons = {
  dashboard:  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  users:      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
  classes:    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
  attendance: <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>,
  report:     <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
  logout:     <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
  teacher:    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  my:         <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
  leave:      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>,
};

const Sidebar = ({ onProfileClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // ✅ Pending lecture leave count badge for teacher
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (user?.role === 'teacher') {
      API.get('/leaves/lecture?status=pending')
        .then(r => setPendingCount(r.data.leaves?.length || 0))
        .catch(() => {});
    }
  }, [user]);

  const adminNav = [
    { to: '/admin',            label: 'Dashboard',      icon: 'dashboard'  },
    { to: '/admin/teachers',   label: 'Teachers',       icon: 'teacher'    },
    { to: '/admin/students',   label: 'Students',       icon: 'users'      },
    { to: '/admin/classes',    label: 'Classes',        icon: 'classes'    },
    { to: '/admin/attendance', label: 'Attendance',     icon: 'attendance' },
    { to: '/admin/reports',    label: 'Reports',        icon: 'report'     },
    { to: '/admin/leaves',     label: 'Leave Requests', icon: 'leave'      },
  ];

  const teacherNav = [
    { to: '/teacher',            label: 'Dashboard',      icon: 'dashboard'  },
    { to: '/teacher/classes',    label: 'My Classes',     icon: 'classes'    },
    { to: '/teacher/attendance', label: 'Mark Attendance',icon: 'attendance' },
    { to: '/teacher/reports',    label: 'Reports & PDF',  icon: 'report'     },
    // ✅ Single "Leaves" item — has both tabs inside (student requests + my leaves)
    { to: '/teacher/leaves',     label: 'Leaves',         icon: 'leave', badge: pendingCount },
  ];

  const studentNav = [
    { to: '/student',            label: 'Dashboard',     icon: 'dashboard'  },
    { to: '/student/classes',    label: 'My Classes',    icon: 'classes'    },
    { to: '/student/attendance', label: 'My Attendance', icon: 'my'         },
    { to: '/student/leaves',     label: 'My Leaves',     icon: 'leave'      },
  ];

  const navItems = user?.role === 'admin' ? adminNav : user?.role === 'teacher' ? teacherNav : studentNav;

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const avatarUrl = user?.avatar
    ? `http://localhost:5000${user.avatar.split('?')[0]}?t=${Date.now()}`
    : null;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🎓</div>
          <div><h2>AttendX</h2><span>Management System</span></div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin' || item.to === '/teacher' || item.to === '/student'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            {icons[item.icon]}
            <span style={{ flex: 1 }}>{item.label}</span>
            {/* ✅ Red badge for pending student leaves */}
            {item.badge > 0 && (
              <span style={{
                background: '#ef4444', color: '#fff',
                borderRadius: '50%', width: 18, height: 18,
                fontSize: '0.65rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div
          onClick={onProfileClick}
          title="Click to view profile"
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px', marginBottom: 10, cursor: 'pointer', borderRadius: 10, transition: 'background 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <div style={{ width: 34, height: 34, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
            {avatarUrl
              ? <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
              : initials
            }
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', opacity: 0.5 }}>✎</span>
        </div>
        <button className="nav-item" style={{ color: '#f87171' }} onClick={handleLogout}>
          {icons.logout} Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;