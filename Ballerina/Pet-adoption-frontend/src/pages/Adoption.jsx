import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Adoption() {
  const [form, setForm] = useState({
    // Personal Information
    full_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    occupation: '',
    
    // Housing Information
    housing_type: 'house',
    rent_or_own: 'own',
    has_yard: false,
    has_fence: false,
    landlord_permission: false,
    
    // Household Information
    household_members: 1,
    has_children: false,
    children_ages: '',
    has_other_pets: false,
    other_pets_description: '',
    
    // Experience and Preferences
    experience_with_pets: '',
    preferred_species: 'dog',
    preferred_size: 'any',
    preferred_age: 'any',
    preferred_gender: 'any',
    good_with_kids_required: false,
    good_with_pets_required: false,
    special_needs_ok: false,
    
    // Veterinary Information
    veterinarian_name: '',
    veterinarian_phone: '',
    
    // Additional Information
    why_adopt: '',
    daily_schedule: '',
    exercise_plan: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    
    // Financial
    income_range: '',
    adoption_fee_ok: true,
    
    // Agreement
    terms_agreed: false
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (user) {
      // Pre-fill form with user data
      setForm(prev => ({
        ...prev,
        full_name: user.full_name || '',
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
  }, [isAuthenticated, user, navigate]);

  function onChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (error) setError('');
  }

  function onSubmit(e) {
    e.preventDefault();
    
    if (!form.terms_agreed) {
      setError('Please agree to the terms and conditions');
      return;
    }

    console.log('Adoption application:', form);
    // Navigate to SuggestedPets page and pass form data via state
    navigate('/suggested-pets', { state: { form } });
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  return (
    <div className="container">
      <div className="form-card" id="adoption-form">
        <h2>Pet Adoption Application</h2>
        <p className="small" style={{ marginBottom: 20, textAlign: 'center' }}>
          Please fill out this comprehensive application to help us find the perfect pet match for you.
        </p>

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

        <form onSubmit={onSubmit}>
          {/* Personal Information */}
          <h3 style={{ marginTop: 30, marginBottom: 15, color: 'var(--accent)' }}>Personal Information</h3>
          
          <div className="grid-2">
            <div className="field">
              <label>Full Name *</label>
              <input
                className="input"
                name="full_name"
                value={form.full_name}
                onChange={onChange}
                required
                disabled={loading}
              />
            </div>
            <div className="field">
              <label>Email *</label>
              <input
                className="input"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label>Phone Number *</label>
              <input
                className="input"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={onChange}
                required
                disabled={loading}
              />
            </div>
            <div className="field">
              <label>Date of Birth</label>
              <input
                className="input"
                name="date_of_birth"
                type="date"
                value={form.date_of_birth}
                onChange={onChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="field">
            <label>Occupation</label>
            <input
              className="input"
              name="occupation"
              value={form.occupation}
              onChange={onChange}
              disabled={loading}
            />
          </div>

          {/* Housing Information */}
          <h3 style={{ marginTop: 30, marginBottom: 15, color: 'var(--accent)' }}>Housing Information</h3>
          
          <div className="grid-2">
            <div className="field">
              <label>Housing Type *</label>
              <select name="housing_type" value={form.housing_type} onChange={onChange} className="input" required>
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="condo">Condominium</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="field">
              <label>Do you rent or own? *</label>
              <select name="rent_or_own" value={form.rent_or_own} onChange={onChange} className="input" required>
                <option value="own">Own</option>
                <option value="rent">Rent</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label>
                <input
                  type="checkbox"
                  name="has_yard"
                  checked={form.has_yard}
                  onChange={onChange}
                  disabled={loading}
                /> Do you have a yard?
              </label>
            </div>
            <br />
            <div className="field">
              <label>
                <input
                  type="checkbox"
                  name="has_fence"
                  checked={form.has_fence}
                  onChange={onChange}
                  disabled={loading}
                /> Is your yard fenced?
              </label>
            </div>
          </div>

          {form.rent_or_own === 'rent' && (
            <div className="field">
              <label>
                <input
                  type="checkbox"
                  name="landlord_permission"
                  checked={form.landlord_permission}
                  onChange={onChange}
                  disabled={loading}
                /> I have landlord permission to have pets
              </label>
            </div>
          )}

          {/* Household Information */}
          <h3 style={{ marginTop: 30, marginBottom: 15, color: 'var(--accent)' }}>Household Information</h3>
          
          <div className="grid-2">
            <div className="field">
              <label>Number of household members</label>
              <input
                className="input"
                name="household_members"
                type="number"
                min="1"
                value={form.household_members}
                onChange={onChange}
                disabled={loading}
              />
            </div>
            <br />
            <div className="field">
              <label>
                <input
                  type="checkbox"
                  name="has_children"
                  checked={form.has_children}
                  onChange={onChange}
                  disabled={loading}
                /> Do you have children?
              </label>
            </div>
          </div>

          {form.has_children && (
            <div className="field">
              <label>Ages of children</label>
              <input
                className="input"
                name="children_ages"
                value={form.children_ages}
                onChange={onChange}
                disabled={loading}
                placeholder="e.g., 5, 8, 12"
              />
            </div>
          )}

          <div className="field">
            <label>
              <input
                type="checkbox"
                name="has_other_pets"
                checked={form.has_other_pets}
                onChange={onChange}
                disabled={loading}
              /> Do you currently have other pets?
            </label>
          </div>

          {form.has_other_pets && (
            <div className="field">
              <label>Please describe your current pets</label>
              <textarea
                className="input"
                name="other_pets_description"
                value={form.other_pets_description}
                onChange={onChange}
                rows={3}
                disabled={loading}
                placeholder="Species, breeds, ages, temperaments..."
              />
            </div>
          )}

          {/* Pet Preferences */}
          <h3 style={{ marginTop: 30, marginBottom: 15, color: 'var(--accent)' }}>Pet Preferences</h3>
          
          <div className="grid-2">
            <div className="field">
              <label>Preferred Species</label>
              <select name="preferred_species" value={form.preferred_species} onChange={onChange} className="input">
                <option value="dog">Dog</option>
                <option value="cat">Cat</option>
                <option value="rabbit">Rabbit</option>
                <option value="bird">Bird</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="field">
              <label>Preferred Size</label>
              <select name="preferred_size" value={form.preferred_size} onChange={onChange} className="input">
                <option value="any">No preference</option>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label>Preferred Age</label>
              <select name="preferred_age" value={form.preferred_age} onChange={onChange} className="input">
                <option value="any">No preference</option>
                <option value="young">Young (under 2 years)</option>
                <option value="adult">Adult (2-7 years)</option>
                <option value="senior">Senior (7+ years)</option>
              </select>
            </div>
            <div className="field">
              <label>Preferred Gender</label>
              <select name="preferred_gender" value={form.preferred_gender} onChange={onChange} className="input">
                <option value="any">No preference</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <br />
          <div className="grid-2">
            <div className="field">
              <label>
                <input
                  type="checkbox"
                  name="good_with_kids_required"
                  checked={form.good_with_kids_required}
                  onChange={onChange}
                  disabled={loading}
                /> Must be good with children
              </label>
            </div>
            <br />
            <div className="field">
              <label>
                <input
                  type="checkbox"
                  name="good_with_pets_required"
                  checked={form.good_with_pets_required}
                  onChange={onChange}
                  disabled={loading}
                /> Must be good with other pets
              </label>
            </div>
          </div>
          <br />

          <div className="field">
            <label>
              <input
                type="checkbox"
                name="special_needs_ok"
                checked={form.special_needs_ok}
                onChange={onChange}
                disabled={loading}
              /> I am open to adopting a pet with special needs
            </label>
          </div>

    
          {/* Financial Information */}
          <h3 style={{ marginTop: 30, marginBottom: 15, color: 'var(--accent)' }}>Financial Information</h3>
          
          <div className="field">
            <label>Annual Income Range</label>
            <select name="income_range" value={form.income_range} onChange={onChange} className="input">
              <option value="">Prefer not to say</option>
              <option value="under_25k">Under LKR 25,000/month</option>
              <option value="25k_50k">LKR 25,000 - 50,000/month</option>
              <option value="50k_100k">LKR 50,000 - 100,000/month</option>
              <option value="100k_plus">Over LKR 100,000/month</option>
            </select>
          </div>

          <div className="field">
            <label>
              <input
                type="checkbox"
                name="adoption_fee_ok"
                checked={form.adoption_fee_ok}
                onChange={onChange}
                disabled={loading}
              /> I understand and agree to pay the adoption fee
            </label>
          </div>

          {/* Terms and Conditions */}
          <h3 style={{ marginTop: 30, marginBottom: 15, color: 'var(--accent)' }}>Agreement</h3>
          
          <div className="field">
            <label>
              <input
                type="checkbox"
                name="terms_agreed"
                checked={form.terms_agreed}
                onChange={onChange}
                disabled={loading}
                required
              /> I agree to the terms and conditions of adoption, including home visits, follow-up checks, and returning the pet if I can no longer care for it. *
            </label>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 30 }}>
            <button
              className="btn"
              type="submit"
              disabled={loading}
              style={{
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Processing...' : 'Find My Perfect Match'}
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={() => window.location.reload()}
              disabled={loading}
            >
              Reset Form
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

