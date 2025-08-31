import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import apiService from '../services/api';
import ds1 from '../images/ds1.jpg';

export default function MyAdoptions() {
  const [adoptions, setAdoptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchAdoptions();
  }, [isAuthenticated, navigate]);

  const fetchAdoptions = async () => {
    try {
      setLoading(true);
      const userAdoptions = await apiService.getUserAdoptions(user.id);
      setAdoptions(userAdoptions);
    } catch (err) {
      console.error('Error fetching adoptions:', err);
      setError('Failed to load your adoption applications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ff9800';
      case 'under_review': return '#2196f3';
      case 'approved': return '#4caf50';
      case 'rejected': return '#f44336';
      case 'completed': return '#8bc34a';
      case 'cancelled': return '#757575';
      default: return '#757575';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'under_review': return '👀';
      case 'approved': return '✅';
      case 'rejected': return '❌';
      case 'completed': return '🎉';
      case 'cancelled': return '🚫';
      default: return '📋';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h2>Loading your adoption applications...</h2>
          <div style={{ fontSize: '2rem', margin: '20px 0' }}>📋</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h2>Oops! Something went wrong</h2>
          <p style={{ color: 'crimson', margin: '20px 0' }}>{error}</p>
          <button className="btn" onClick={fetchAdoptions}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h2 className="center">My Adoption Applications</h2>
      
      {adoptions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <div style={{ fontSize: '4rem', margin: '20px 0' }}>📝</div>
          <h3>No adoption applications yet</h3>
          <p>Ready to find your perfect companion? Start by browsing available pets!</p>
          <button className="btn" onClick={() => navigate('/adopt')}>
            Start Adoption Process
          </button>
        </div>
      ) : (
        <>
          <p className="center small" style={{ marginBottom: '30px' }}>
            You have {adoptions.length} adoption {adoptions.length === 1 ? 'application' : 'applications'}
          </p>
          
          <div style={{ display: 'grid', gap: '20px' }}>
            {adoptions.map((adoption) => {
              const pet = adoption.pets || adoption.pet || {};
              return (
                <div 
                  key={adoption.id} 
                  style={{
                    backgroundColor: 'var(--card)',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: 'var(--shadow)',
                    border: `3px solid ${getStatusColor(adoption.status)}20`
                  }}
                >
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                    {/* Pet Image */}
                    <div style={{ flexShrink: 0 }}>
                      <img 
                        src={pet.image_urls?.[0] || ds1} 
                        alt={pet.name || 'Pet'}
                        style={{
                          width: '120px',
                          height: '120px',
                          objectFit: 'cover',
                          borderRadius: '8px'
                        }}
                        onError={(e) => {
                          e.target.src = ds1; // Fallback image
                        }}
                      />
                    </div>

                    {/* Application Details */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                        <div>
                          <h3 style={{ margin: '0 0 5px 0' }}>{pet.name || 'Unknown Pet'}</h3>
                          <p style={{ margin: '0', color: 'var(--muted)', fontSize: '0.9rem' }}>
                            Application submitted on {formatDate(adoption.created_at)}
                          </p>
                        </div>
                        
                        <div style={{
                          backgroundColor: getStatusColor(adoption.status),
                          color: 'white',
                          padding: '8px 12px',
                          borderRadius: '20px',
                          fontSize: '0.9rem',
                          fontWeight: 'bold',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}>
                          {getStatusIcon(adoption.status)} {adoption.status.replace('_', ' ').toUpperCase()}
                        </div>
                      </div>

                      {/* Pet Details */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginBottom: '15px' }}>
                        {pet.age_years && (
                          <div>
                            <strong>Age:</strong> {pet.age_years} {pet.age_years === 1 ? 'year' : 'years'}
                          </div>
                        )}
                        {pet.size && (
                          <div>
                            <strong>Size:</strong> {pet.size}
                          </div>
                        )}
                        {pet.gender && (
                          <div>
                            <strong>Gender:</strong> {pet.gender}
                          </div>
                        )}
                        {pet.adoption_fee && (
                          <div>
                            <strong>Fee:</strong> LKR {pet.adoption_fee.toLocaleString()}
                          </div>
                        )}
                      </div>

                      {/* Status-specific Information */}
                      {adoption.status === 'pending' && (
                        <div style={{ backgroundColor: '#fff3cd', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
                          <strong>⏳ Application Pending</strong>
                          <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem' }}>
                            Your application is in queue for review. We'll contact you soon!
                          </p>
                        </div>
                      )}

                      {adoption.status === 'under_review' && (
                        <div style={{ backgroundColor: '#d1ecf1', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
                          <strong>👀 Under Review</strong>
                          <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem' }}>
                            Our team is reviewing your application. This may take 2-3 business days.
                          </p>
                        </div>
                      )}

                      {adoption.status === 'approved' && (
                        <div style={{ backgroundColor: '#d4edda', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
                          <strong>✅ Application Approved!</strong>
                          <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem' }}>
                            Congratulations! Please contact us to arrange the next steps.
                          </p>
                          {adoption.approved_at && (
                            <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem', color: 'var(--muted)' }}>
                              Approved on {formatDate(adoption.approved_at)}
                            </p>
                          )}
                        </div>
                      )}

                      {adoption.status === 'rejected' && (
                        <div style={{ backgroundColor: '#f8d7da', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
                          <strong>❌ Application Not Approved</strong>
                          {adoption.rejection_reason && (
                            <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem' }}>
                              Reason: {adoption.rejection_reason}
                            </p>
                          )}
                          <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem' }}>
                            Don't give up! There are many other pets looking for homes.
                          </p>
                        </div>
                      )}

                      {adoption.status === 'completed' && (
                        <div style={{ backgroundColor: '#d4edda', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
                          <strong>🎉 Adoption Completed!</strong>
                          <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem' }}>
                            Welcome to your new family member! We hope you have many happy years together.
                          </p>
                          {adoption.completed_at && (
                            <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem', color: 'var(--muted)' }}>
                              Completed on {formatDate(adoption.completed_at)}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Application Data Summary */}
                      {adoption.application_data && (
                        <details style={{ marginTop: '15px' }}>
                          <summary style={{ cursor: 'pointer', fontWeight: 'bold', marginBottom: '10px' }}>
                            View Application Details
                          </summary>
                          <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '5px', fontSize: '0.9rem' }}>
                            {adoption.application_data.why_adopt && (
                              <div style={{ marginBottom: '10px' }}>
                                <strong>Why adopt:</strong> {adoption.application_data.why_adopt}
                              </div>
                            )}
                            {adoption.application_data.housing_type && (
                              <div style={{ marginBottom: '10px' }}>
                                <strong>Housing:</strong> {adoption.application_data.housing_type} 
                                {adoption.application_data.rent_or_own && ` (${adoption.application_data.rent_or_own})`}
                              </div>
                            )}
                            {adoption.application_data.has_children !== undefined && (
                              <div style={{ marginBottom: '10px' }}>
                                <strong>Has children:</strong> {adoption.application_data.has_children ? 'Yes' : 'No'}
                                {adoption.application_data.children_ages && ` (Ages: ${adoption.application_data.children_ages})`}
                              </div>
                            )}
                            {adoption.application_data.has_other_pets !== undefined && (
                              <div style={{ marginBottom: '10px' }}>
                                <strong>Has other pets:</strong> {adoption.application_data.has_other_pets ? 'Yes' : 'No'}
                              </div>
                            )}
                            {adoption.application_data.experience_with_pets && (
                              <div style={{ marginBottom: '10px' }}>
                                <strong>Experience:</strong> {adoption.application_data.experience_with_pets}
                              </div>
                            )}
                          </div>
                        </details>
                      )}

                      {/* Action Buttons */}
                      <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
                        {adoption.status === 'approved' && (
                          <button className="btn" onClick={() => navigate('/contact')}>
                            Contact Us
                          </button>
                        )}
                        {adoption.status === 'rejected' && (
                          <button className="btn secondary" onClick={() => navigate('/adopt')}>
                            Apply for Another Pet
                          </button>
                        )}
                        {adoption.status === 'completed' && (
                          <button className="btn secondary" onClick={() => navigate('/contact')}>
                            Share Success Story
                          </button>
                        )}
                        {(adoption.status === 'pending' || adoption.status === 'under_review') && (
                          <button className="btn secondary" onClick={() => navigate('/contact')}>
                            Contact About Application
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: 'center', marginTop: '40px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
            <h3>Looking for more pets?</h3>
            <p>Continue your search and find more furry friends to love!</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '15px' }}>
              <button className="btn" onClick={() => navigate('/adopt')}>
                Browse More Pets
              </button>
              <button className="btn secondary" onClick={() => navigate('/favorites')}>
                View Favorites
              </button>
              <button className="btn secondary" onClick={() => navigate('/contact')}>
                Contact Support
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}