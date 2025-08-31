import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth'; // Assuming useAuth is exported from AuthContext.jsx

export default function Register() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm: '',
    phone: '',
    address: '',
    city: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
    if (success) setSuccess('');
  }

  async function onSubmit(e) {
    e.preventDefault();
    
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const userData = {
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        address: form.address,
        city: form.city
      };

      const result = await register(userData);
      
      if (result.success) {
        if (result.user) {
          navigate('/');
        } else {
          setSuccess(result.message || 'Registration successful! Please check your email.');
        }
      } else {
        setError(result.error || 'Registration failed');
      }
    } catch (err) {
      // *** ESLINT FIX: Use the 'err' variable to display the actual error message ***
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="form-card">
        <h2>Join KindPaws</h2>
        <p className="small" style={{ marginBottom: 20, textAlign: 'center' }}>
          Create your account to start helping pets find their forever homes
        </p>
        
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
          
          {success && (
            <div style={{
              color: 'green',
              marginBottom: 15,
              padding: 10,
              backgroundColor: '#e6ffe6',
              borderRadius: 5,
              border: '1px solid #ccffcc'
            }}>
              {success}
            </div>
          )}
          
          {/* ... rest of the form is unchanged ... */}
          <div className="field">
            <label>Full Name *</label>
            <input
              className="input"
              name="full_name"
              value={form.full_name}
              onChange={onChange}
              required
              disabled={loading}
              placeholder="Enter your full name"
            />
          </div>
          <div className="field">
            <label>Email Address *</label>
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
            <label>Phone Number</label>
            <input
              className="input"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={onChange}
              disabled={loading}
              placeholder="Enter your phone number"
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Address</label>
              <input
                className="input"
                name="address"
                value={form.address}
                onChange={onChange}
                disabled={loading}
                placeholder="Street address"
              />
            </div>
            <div className="field">
              <label>City</label>
              <input
                className="input"
                name="city"
                value={form.city}
                onChange={onChange}
                disabled={loading}
                placeholder="City"
              />
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Password *</label>
              <input
                className="input"
                name="password"
                type="password"
                value={form.password}
                onChange={onChange}
                required
                disabled={loading}
                placeholder="Create a password"
                minLength="6"
              />
            </div>
            <div className="field">
              <label>Confirm Password *</label>
              <input
                className="input"
                name="confirm"
                type="password"
                value={form.confirm}
                onChange={onChange}
                required
                disabled={loading}
                placeholder="Confirm your password"
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            <button
              className="btn"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>
          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <p className="small">
              Already have an account? <Link to="/login">Sign in here</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}