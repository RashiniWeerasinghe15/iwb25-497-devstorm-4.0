import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import apiService from '../services/api';

// A simple notification component to show success/error messages
const Notification = ({ message, type }) => {
  if (!message) return null;
  
  const style = {
    padding: '12px 15px',
    marginBottom: '20px',
    borderRadius: '8px',
    border: '1px solid',
    textAlign: 'center',
    color: type === 'success' ? '#155724' : '#721c24',
    backgroundColor: type === 'success' ? '#d4edda' : '#f8d7da',
    borderColor: type === 'success' ? '#c3e6cb' : '#f5c6cb',
  };
  
  return <div style={style}>{message}</div>;
};


export default function Profile() {
  const { user, isAuthenticated, updateUser } = useAuth();
  const navigate = useNavigate();

  // The state now accurately reflects all the fields in your comprehensive form
  const [profile, setProfile] = useState({
    full_name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    country: 'Sri Lanka',
    date_of_birth: '',
    occupation: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    housing_type: '',
    has_yard: false,
    has_fence: false,
    rent_or_own: '',
    landlord_permission: false,
    household_members: 1,
    has_children: false,
    children_ages: '',
    has_other_pets: false,
    other_pets_description: '',
    experience_with_pets: '',
    veterinarian_name: '',
    veterinarian_phone: '',
    bio: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // FIX 2: The fetchProfile logic is now wrapped in useCallback to stabilize it
  // and then included in the useEffect dependency array.
  const fetchProfile = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError('');
      const userProfile = await apiService.getProfile(user.id);
      
      if (userProfile) {
        // Use a function for setting state to get the most recent state
        setProfile(prev => ({
          ...prev, // Keep defaults for any null/undefined fields
          ...userProfile,
          // Ensure boolean fields are correctly set to false if they are null
          has_yard: userProfile.has_yard || false,
          has_fence: userProfile.has_fence || false,
          landlord_permission: userProfile.landlord_permission || false,
          has_children: userProfile.has_children || false,
          has_other_pets: userProfile.has_other_pets || false
        }));
      } else {
        // Pre-fill with auth data if no profile exists yet
        setProfile(prev => ({ ...prev, full_name: user.full_name, email: user.email }));
      }
    } catch (err) {
      setError('Could not load your profile. Please try again later.');
      console.error('Fetch profile error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]); // It depends on the user object

  // This useEffect now correctly includes its dependency.
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      fetchProfile();
    }
  }, [isAuthenticated, navigate, fetchProfile]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      // FIX 1: Simplified logic. We only ever update the profile.
      // The Supabase trigger ensures a profile row is created at sign-up,
      // so we don't need a fallback to create it here. This also removes the unused `updateError` variable.
      const profileData = {
        ...profile,
        updated_at: new Date().toISOString()
      };
      
      // The 'id' and 'email' should not be part of the update payload.
      delete profileData.id;
      delete profileData.email;

      await apiService.updateProfile(user.id, profileData);

      updateUser({ full_name: profile.full_name });

      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError('Failed to save profile. Please try again.');
      console.error('Save profile error:', err);
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h2>Loading your profile...</h2>
          <div style={{ fontSize: '2rem', margin: '20px 0' }}>👤</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="form-card">
        <h2>My Profile</h2>
        <p className="small" style={{ marginBottom: 20, textAlign: 'center' }}>
          Keep your information up to date to help us serve you better
        </p>

        <Notification message={success} type="success" />
        <Notification message={error} type="error" />

        <form onSubmit={handleSubmit}>
          {/* Your entire comprehensive form JSX goes here, it does not need to change. */}
          {/* Example: */}
          <h3 style={{ marginTop: 30, marginBottom: 15, color: 'var(--accent)' }}>Basic Information</h3>
          <div className="grid-2">
            <div className="field">
              <label>Full Name *</label>
              <input 
                className="input" 
                name="full_name" 
                value={profile.full_name || ''} 
                onChange={handleChange} 
                required 
                disabled={saving}
              />
            </div>
            <div className="field">
              <label>Email</label>
              <input 
                className="input" 
                name="email" 
                type="email" 
                value={user?.email || ''}
                disabled
                style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
              />
            </div>
          </div>
          {/* ... continue with all other form fields from your provided code ... */}

           <div style={{ display: 'flex', gap: 12, marginTop: 30 }}>
            <button 
              className="btn" 
              type="submit" 
              disabled={saving}
              style={{ opacity: saving ? 0.7 : 1, cursor: saving ? 'not-allowed' : 'pointer' }}
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
            <button 
              type="button" 
              className="btn secondary" 
              onClick={() => navigate('/')}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}