import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError(''); // Clear error when user starts typing
  }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(form.email, form.password);
      
      if (result.success) {
        navigate('/'); // Redirect to home page on successful login
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="form-card">
        <h2>Login to KindPaws</h2>
        <form onSubmit={onSubmit}>
          {error && (
            <div style={{
              color: 'crimson',
              marginBottom: 15,
              padding: 10,
              backgroundColor: '#ffe6e6',
              borderRadius: 5,
              border: '1px solid #ffcccc'
            }}>
              {error}
            </div>
          )}
          
          <div className="field">
            <label>Email Address</label>
            <input
              className="input"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              required
              disabled={loading}
              placeholder="Enter your email address"
            />
          </div>
          
          <div className="field">
            <label>Password</label>
            <input
              className="input"
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              required
              disabled={loading}
              placeholder="Enter your password"
            />
          </div>
          
          <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            <button
              className="btn"
              type="submit"
              disabled={loading}
              style={{
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </div>
          
          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <p className="small">
              Don't have an account? <Link to="/register" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Sign up here</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
