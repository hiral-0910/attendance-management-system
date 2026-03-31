import React, { useState, useEffect } from 'react';
import API from '../../utils/api';

const StudentClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/classes/my').then(r => setClasses(r.data.classes.filter(Boolean))).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="topbar">
        <div className="topbar-left"><h2>My Classes</h2><p>All classes you are enrolled in</p></div>
      </div>

      {loading ? <div className="loading-center"><div className="spinner"></div></div> : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:20 }}>
          {classes.map(cls => cls && (
            <div key={cls.id} className="card">
              <div style={{ width:46, height:46, background:'linear-gradient(135deg, #6366f1, #0ea5e9)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, marginBottom:14 }}>📚</div>
              <h3 style={{ marginBottom:4 }}>{cls.name}</h3>
              <p className="text-muted text-sm" style={{ marginBottom:14 }}>{cls.subject}</p>
              <div className="divider" />
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {cls.teacher && <div className="text-sm"><span className="text-muted">Teacher: </span>{cls.teacher.name}</div>}
                {cls.schedule && <div className="text-sm"><span className="text-muted">Schedule: </span>{cls.schedule}</div>}
                {cls.room && <div className="text-sm"><span className="text-muted">Room: </span>{cls.room}</div>}
              </div>
            </div>
          ))}
          {classes.length === 0 && (
            <div className="empty-state" style={{ gridColumn:'1/-1' }}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13" /></svg>
              <h3>No Classes Enrolled</h3><p>Contact your admin to enroll in classes</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentClasses;
