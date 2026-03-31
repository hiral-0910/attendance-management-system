import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', phone: '', department: '' });
  const [loading, setLoading] = useState(false);
  const [adminExists, setAdminExists] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/auth/check-admin').then(r => setAdminExists(r.data.adminExists));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await API.post('/auth/register-admin', { name: form.name, email: form.email, password: form.password, phone: form.phone, department: form.department });
      toast.success('Admin registered! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (adminExists) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div className="auth-logo-icon" style={{ margin: '0 auto 16px', fontSize: 32 }}>🔒</div>
          <h2 style={{ marginBottom: 10 }}>Admin Already Registered</h2>
          <p className="text-muted" style={{ marginBottom: 24 }}>Only one admin account is allowed. Please login instead.</p>
          <Link to="/login" className="btn btn-primary" style={{ justifyContent: 'center' }}>Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🎓</div>
          <h1>Admin Registration</h1>
          <p>Create the admin account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-input" placeholder="John Doe" value={form.name}
                onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input type="text" className="form-input" placeholder="Administration" value={form.department}
                onChange={e => setForm({...form, department: e.target.value})} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" className="form-input" placeholder="admin@school.com" value={form.email}
              onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input type="text" className="form-input" placeholder="+91 ..." value={form.phone}
              onChange={e => setForm({...form, phone: e.target.value})} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-input" placeholder="••••••••" value={form.password}
                onChange={e => setForm({...form, password: e.target.value})} required minLength={6} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input type="password" className="form-input" placeholder="••••••••" value={form.confirm}
                onChange={e => setForm({...form, confirm: e.target.value})} required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary w-full" style={{ justifyContent: 'center', padding: '13px' }} disabled={loading}>
            {loading ? 'Registering...' : 'Create Admin Account'}
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: 16 }} className="text-muted">
          Already have account? <Link to="/login" style={{ color: 'var(--primary-light)' }}>Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
