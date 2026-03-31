// import React from 'react';
// import { Navigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import Sidebar from './Sidebar';

// const ProtectedRoute = ({ children, allowedRoles }) => {
//   const { user } = useAuth();
//   if (!user) return <Navigate to="/login" replace />;
//   if (allowedRoles && !allowedRoles.includes(user.role)) {
//     const redirect = user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student';
//     return <Navigate to={redirect} replace />;
//   }
//   return (
//     <div className="app-layout">
//       <Sidebar />
//       <main className="main-content">{children}</main>
//     </div>
//   );
// };

// export default ProtectedRoute;





// import React, { useState, useRef } from 'react';
// import { Navigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import Sidebar from './Sidebar';
// import API from '../utils/api';
// import toast from 'react-hot-toast';

// const getAvatarUrl = (avatar) => {
//   if (!avatar) return null;
//   if (avatar.startsWith('http')) return avatar;
//   return `http://localhost:5000${avatar}`;
// };

// const ProfileModal = ({ onClose }) => {
//   const { user, updateUser } = useAuth();
//   const fileInputRef = useRef();
//   const [uploading, setUploading] = useState(false);
//   const [preview, setPreview] = useState(getAvatarUrl(user?.avatar));

//   const roleColors = {
//     admin:   { bg: '#fee2e2', color: '#991b1b' },
//     teacher: { bg: '#e0e7ff', color: '#3730a3' },
//     student: { bg: '#dcfce7', color: '#166534' },
//   };
//   const roleStyle = roleColors[user?.role] || roleColors.student;

//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     if (file.size > 2 * 1024 * 1024) {
//       toast.error('Image must be under 2MB');
//       return;
//     }
//     setPreview(URL.createObjectURL(file));
//     handleUpload(file);
//   };

//   const handleUpload = async (file) => {
//     setUploading(true);
//     try {
//       const formData = new FormData();
//       formData.append('avatar', file);
//       const { data } = await API.post('/profile/avatar', formData, {
//         headers: { 'Content-Type': 'multipart/form-data' },
//       });
//       updateUser({ avatar: data.avatar });
//       toast.success('Profile picture updated!');
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Upload failed');
//       setPreview(getAvatarUrl(user?.avatar));
//     } finally {
//       setUploading(false);
//     }
//   };

//   const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

//   return (
//     <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()} style={{ zIndex: 9999 }}>
//       <div className="modal" style={{ maxWidth: 400, textAlign: 'center' }}>
//         <div className="modal-header" style={{ justifyContent: 'space-between' }}>
//           <h3>My Profile</h3>
//           <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
//         </div>

//         <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0 16px' }}>
//           <div style={{ position: 'relative', marginBottom: 16 }}>
//             <div style={{
//               width: 100, height: 100, borderRadius: '50%',
//               overflow: 'hidden', border: '3px solid var(--primary, #6366f1)',
//               display: 'flex', alignItems: 'center', justifyContent: 'center',
//               background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
//               fontSize: '2rem', fontWeight: 700, color: '#fff',
//             }}>
//               {preview
//                 ? <img src={preview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                 : initials
//               }
//             </div>
//             <button
//               onClick={() => fileInputRef.current.click()}
//               disabled={uploading}
//               style={{
//                 position: 'absolute', bottom: 0, right: 0,
//                 width: 30, height: 30, borderRadius: '50%',
//                 background: 'var(--primary, #6366f1)',
//                 border: '2px solid var(--bg, #0f0f23)',
//                 display: 'flex', alignItems: 'center', justifyContent: 'center',
//                 cursor: 'pointer', fontSize: '0.85rem',
//               }}
//             >
//               {uploading ? '⏳' : '📷'}
//             </button>
//             <input
//               ref={fileInputRef}
//               type="file"
//               accept="image/jpeg,image/png,image/webp"
//               style={{ display: 'none' }}
//               onChange={handleFileChange}
//             />
//           </div>

//           <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 20 }}>
//             Click 📷 to upload · JPG, PNG, WEBP · Max 2MB
//           </p>

//           <div style={{ width: '100%', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 12 }}>
//             <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
//               <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</div>
//               <div style={{ fontWeight: 600 }}>{user?.name}</div>
//             </div>

//             <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
//               <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</div>
//               <div style={{ fontWeight: 600 }}>{user?.email}</div>
//             </div>

//             <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//               <div>
//                 <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Role</div>
//                 <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{user?.role}</div>
//               </div>
//               <span style={{ background: roleStyle.bg, color: roleStyle.color, padding: '3px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}>
//                 {user?.role}
//               </span>
//             </div>

//             {user?.department && (
//               <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
//                 <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Department</div>
//                 <div style={{ fontWeight: 600 }}>{user?.department}</div>
//               </div>
//             )}

//             {user?.role === 'student' && user?.semester && (
//               <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
//                 <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Semester</div>
//                 <div style={{ fontWeight: 600 }}>Semester {user?.semester}</div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// const ProtectedRoute = ({ children, allowedRoles }) => {
//   const { user } = useAuth();
//   const [showProfile, setShowProfile] = useState(false);

//   if (!user) return <Navigate to="/login" replace />;
//   if (allowedRoles && !allowedRoles.includes(user.role)) {
//     const redirect = user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student';
//     return <Navigate to={redirect} replace />;
//   }

//   const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
//   const avatarUrl = getAvatarUrl(user?.avatar);

//   return (
//     <div className="app-layout">
//       <Sidebar />

//       <button
//         onClick={() => setShowProfile(true)}
//         style={{
//           position: 'fixed', top: 16, right: 24, zIndex: 1000,
//           display: 'flex', alignItems: 'center', gap: 10,
//           background: 'var(--card-bg, #1a1a2e)',
//           border: '1px solid var(--border, rgba(255,255,255,0.08))',
//           borderRadius: 40, padding: '6px 14px 6px 6px',
//           cursor: 'pointer', transition: 'all 0.2s',
//         }}
//         onMouseEnter={e => e.currentTarget.style.borderColor = '#6366f1'}
//         onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border, rgba(255,255,255,0.08))'}
//       >
//         <div style={{
//           width: 32, height: 32, borderRadius: '50%', overflow: 'hidden',
//           background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
//           display: 'flex', alignItems: 'center', justifyContent: 'center',
//           fontSize: '0.78rem', fontWeight: 700, color: '#fff', flexShrink: 0,
//         }}>
//           {avatarUrl
//             ? <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//             : initials
//           }
//         </div>
//         <div style={{ textAlign: 'left' }}>
//           <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text, #f1f5f9)', lineHeight: 1.2 }}>
//             {user?.name?.split(' ')[0]}
//           </div>
//           <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize', lineHeight: 1.2 }}>
//             {user?.role}
//           </div>
//         </div>
//       </button>

//       <main className="main-content">{children}</main>

//       {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
//     </div>
//   );
// };

// export default ProtectedRoute;





// import React, { useState, useRef } from 'react';
// import { Navigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import Sidebar from './Sidebar';
// import API from '../utils/api';
// import toast from 'react-hot-toast';

// const getAvatarUrl = (avatar) => {
//   if (!avatar) return null;
//   const base = avatar.startsWith('http') ? avatar : `http://localhost:5000${avatar}`;
//   return `${base}?t=${Date.now()}`; // ✅ forces browser to skip cache
// };

// const ProfileModal = ({ onClose }) => {
//   const { user, updateUser } = useAuth();
//   const fileInputRef = useRef();
//   const [uploading, setUploading] = useState(false);
//   const [preview, setPreview] = useState(getAvatarUrl(user?.avatar));
//   const [selectedFile, setSelectedFile] = useState(null);

//   const roleColors = {
//     admin: { bg: '#fee2e2', color: '#991b1b' },
//     teacher: { bg: '#e0e7ff', color: '#3730a3' },
//     student: { bg: '#dcfce7', color: '#166534' },
//   };
//   const roleStyle = roleColors[user?.role] || roleColors.student;

//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     if (file.size > 2 * 1024 * 1024) {
//       toast.error('Image must be under 2MB');
//       return;
//     }
//     setPreview(URL.createObjectURL(file));
//     setSelectedFile(file);
//   };

//   const handleSave = async () => {
//     if (!selectedFile) return;
//     setUploading(true);
//     try {
//       const formData = new FormData();
//       formData.append('avatar', selectedFile);
//       const { data } = await API.post('/profile/avatar', formData, {
//         headers: { 'Content-Type': 'multipart/form-data' },
//       });
//       // updateUser({ avatar: data.avatar + '?t=' + Date.now() });
//       updateUser({ avatar: data.avatar });
//       toast.success('Profile picture updated!');
//       setSelectedFile(null);
//       setPreview(`http://localhost:5000${data.avatar}?t=${Date.now()}`);
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Upload failed');
//       setPreview(getAvatarUrl(user?.avatar));
//     } finally {
//       setUploading(false);
//     }
//   };

//   const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

//   return (
//     <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()} style={{ zIndex: 9999 }}>
//       <div className="modal" style={{ maxWidth: 400, textAlign: 'center' }}>
//         <div className="modal-header" style={{ justifyContent: 'space-between' }}>
//           <h3>My Profile</h3>
//           <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
//         </div>

//         <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0 16px' }}>
//           <div style={{ position: 'relative', marginBottom: 16 }}>
//             <div style={{
//               width: 100, height: 100, borderRadius: '50%',
//               overflow: 'hidden', border: '3px solid var(--primary, #6366f1)',
//               display: 'flex', alignItems: 'center', justifyContent: 'center',
//               background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
//               fontSize: '2rem', fontWeight: 700, color: '#fff',
//             }}>
//               {/* {preview
//                 ? <img src={preview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                 : initials
//               } */}
//               {(preview || user?.avatar) ? (
//                 <img
//                   src={preview || `http://localhost:5000${user.avatar}`}
//                   alt="avatar"
//                   style={{ width: '100%', height: '100%', objectFit: 'cover' }}
//                 />
//               ) : (
//                 initials
//               )}
//             </div>
//             <button
//               onClick={() => fileInputRef.current.click()}
//               disabled={uploading}
//               style={{
//                 position: 'absolute', bottom: 0, right: 0,
//                 width: 30, height: 30, borderRadius: '50%',
//                 background: 'var(--primary, #6366f1)',
//                 border: '2px solid var(--bg, #0f0f23)',
//                 display: 'flex', alignItems: 'center', justifyContent: 'center',
//                 cursor: 'pointer', fontSize: '0.85rem',
//               }}
//             >
//               📷
//             </button>
//             <input
//               ref={fileInputRef}
//               type="file"
//               accept="image/jpeg,image/png,image/webp"
//               style={{ display: 'none' }}
//               onChange={handleFileChange}
//             />
//           </div>

//           <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 20 }}>
//             Click 📷 to choose photo · JPG, PNG, WEBP · Max 2MB
//           </p>

//           {selectedFile && (
//             <div style={{ width: '100%', marginBottom: 16, display: 'flex', gap: 10 }}>
//               <button
//                 className="btn btn-primary"
//                 style={{ flex: 1 }}
//                 onClick={handleSave}
//                 disabled={uploading}
//               >
//                 {uploading ? 'Saving...' : '💾 Save Profile Picture'}
//               </button>
//               <button
//                 className="btn btn-outline"
//                 onClick={() => {
//                   setSelectedFile(null);
//                   setPreview(getAvatarUrl(user?.avatar));
//                 }}
//               >
//                 Cancel
//               </button>
//             </div>
//           )}

//           <div style={{ width: '100%', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 12 }}>
//             <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
//               <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</div>
//               <div style={{ fontWeight: 600 }}>{user?.name}</div>
//             </div>

//             <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
//               <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</div>
//               <div style={{ fontWeight: 600 }}>{user?.email}</div>
//             </div>

//             <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//               <div>
//                 <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Role</div>
//                 <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{user?.role}</div>
//               </div>
//               <span style={{ background: roleStyle.bg, color: roleStyle.color, padding: '3px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}>
//                 {user?.role}
//               </span>
//             </div>

//             {user?.department && (
//               <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
//                 <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Department</div>
//                 <div style={{ fontWeight: 600 }}>{user?.department}</div>
//               </div>
//             )}

//             {user?.role === 'student' && user?.semester && (
//               <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
//                 <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Semester</div>
//                 <div style={{ fontWeight: 600 }}>Semester {user?.semester}</div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// const ProtectedRoute = ({ children, allowedRoles }) => {
//   const { user } = useAuth();
//   const [showProfile, setShowProfile] = useState(false);

//   if (!user) return <Navigate to="/login" replace />;
//   if (allowedRoles && !allowedRoles.includes(user.role)) {
//     const redirect = user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student';
//     return <Navigate to={redirect} replace />;
//   }

//   const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
//   const avatarUrl = getAvatarUrl(user?.avatar);

//   return (
//     <div className="app-layout">
//       <Sidebar />

//       <button
//         onClick={() => setShowProfile(true)}
//         style={{
//           position: 'fixed', top: 16, right: 24, zIndex: 1000,
//           display: 'flex', alignItems: 'center', gap: 10,
//           background: 'var(--card-bg, #1a1a2e)',
//           border: '1px solid var(--border, rgba(255,255,255,0.08))',
//           borderRadius: 40, padding: '6px 14px 6px 6px',
//           cursor: 'pointer', transition: 'all 0.2s',
//         }}
//         onMouseEnter={e => e.currentTarget.style.borderColor = '#6366f1'}
//         onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border, rgba(255,255,255,0.08))'}
//       >
//         <div style={{
//           width: 32, height: 32, borderRadius: '50%', overflow: 'hidden',
//           background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
//           display: 'flex', alignItems: 'center', justifyContent: 'center',
//           fontSize: '0.78rem', fontWeight: 700, color: '#fff', flexShrink: 0,
//         }}>
//           {avatarUrl
//             ? <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//             : initials
//           }
//         </div>
//         <div style={{ textAlign: 'left' }}>
//           <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text, #f1f5f9)', lineHeight: 1.2 }}>
//             {user?.name?.split(' ')[0]}
//           </div>
//           <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize', lineHeight: 1.2 }}>
//             {user?.role}
//           </div>
//         </div>
//       </button>

//       <main className="main-content">{children}</main>

//       {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
//     </div>
//   );
// };



// export default ProtectedRoute;






import React, { useState, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import API from '../utils/api';
import toast from 'react-hot-toast';

const getAvatarUrl = (avatar) => {
  if (!avatar) return null;
  const base = avatar.startsWith('http') ? avatar : `http://localhost:5000${avatar}`;
  return `${base}?t=${Date.now()}`;
};

const ProfileModal = ({ onClose }) => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef();
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(getAvatarUrl(user?.avatar));
  const [selectedFile, setSelectedFile] = useState(null);

  const roleColors = {
    admin:   { bg: '#fee2e2', color: '#991b1b' },
    teacher: { bg: '#e0e7ff', color: '#3730a3' },
    student: { bg: '#dcfce7', color: '#166534' },
  };
  const roleStyle = roleColors[user?.role] || roleColors.student;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB');
      return;
    }
    setPreview(URL.createObjectURL(file));
    setSelectedFile(file);
  };

  const handleSave = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);
      const { data } = await API.post('/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser({ avatar: data.avatar });
      toast.success('Profile picture updated!');
      setSelectedFile(null);
      setPreview(`http://localhost:5000${data.avatar}?t=${Date.now()}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
      setPreview(getAvatarUrl(user?.avatar));
    } finally {
      setUploading(false);
    }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()} style={{ zIndex: 9999 }}>
      <div className="modal" style={{ maxWidth: 400, textAlign: 'center' }}>
        <div className="modal-header" style={{ justifyContent: 'space-between' }}>
          <h3>My Profile</h3>
          <button className="btn btn-outline btn-icon" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0 16px' }}>
          <div style={{ position: 'relative', marginBottom: 16 }}>
            <div style={{
              width: 100, height: 100, borderRadius: '50%',
              overflow: 'hidden', border: '3px solid var(--primary, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
              fontSize: '2rem', fontWeight: 700, color: '#fff',
            }}>
              {(preview || user?.avatar) ? (
                <img
                  src={preview || `http://localhost:5000${user.avatar}`}
                  alt="avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : initials}
            </div>
            <button
              onClick={() => fileInputRef.current.click()}
              disabled={uploading}
              style={{
                position: 'absolute', bottom: 0, right: 0,
                width: 30, height: 30, borderRadius: '50%',
                background: 'var(--primary, #6366f1)',
                border: '2px solid var(--bg, #0f0f23)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: '0.85rem',
              }}
            >
              📷
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>

          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 20 }}>
            Click 📷 to choose photo · JPG, PNG, WEBP · Max 2MB
          </p>

          {selectedFile && (
            <div style={{ width: '100%', marginBottom: 16, display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSave} disabled={uploading}>
                {uploading ? 'Saving...' : '💾 Save Profile Picture'}
              </button>
              <button className="btn btn-outline" onClick={() => { setSelectedFile(null); setPreview(getAvatarUrl(user?.avatar)); }}>
                Cancel
              </button>
            </div>
          )}

          <div style={{ width: '100%', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</div>
              <div style={{ fontWeight: 600 }}>{user?.name}</div>
            </div>
            <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</div>
              <div style={{ fontWeight: 600 }}>{user?.email}</div>
            </div>
            <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Role</div>
                <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{user?.role}</div>
              </div>
              <span style={{ background: roleStyle.bg, color: roleStyle.color, padding: '3px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}>
                {user?.role}
              </span>
            </div>
            {user?.department && (
              <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Department</div>
                <div style={{ fontWeight: 600 }}>{user?.department}</div>
              </div>
            )}
            {user?.role === 'student' && user?.semester && (
              <div style={{ background: 'var(--bg-secondary, #1e1e3a)', borderRadius: 10, padding: '12px 16px' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Semester</div>
                <div style={{ fontWeight: 600 }}>Semester {user?.semester}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  const [showProfile, setShowProfile] = useState(false);

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const redirect = user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student';
    return <Navigate to={redirect} replace />;
  }

  return (
    <div className="app-layout">
      <Sidebar onProfileClick={() => setShowProfile(true)} />
      <main className="main-content">{children}</main>
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </div>
  );
};

export default ProtectedRoute;