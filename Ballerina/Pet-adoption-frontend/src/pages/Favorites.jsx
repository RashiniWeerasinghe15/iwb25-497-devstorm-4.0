import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import apiService from '../services/api';
import ds1 from '../images/ds1.jpg';

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchFavorites();
  }, [isAuthenticated, navigate]);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const userFavorites = await apiService.getUserFavorites(user.id);
      setFavorites(userFavorites);
    } catch (err) {
      console.error('Error fetching favorites:', err);
      setError('Failed to load your favorites. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (petId) => {
    try {
      await apiService.removeFromFavorites(user.id, petId);
      setFavorites(prev => prev.filter(fav => fav.pet_id !== petId));
    } catch (err) {
      console.error('Error removing favorite:', err);
      alert('Failed to remove from favorites. Please try again.');
    }
  };

  const handleAdoptionRequest = async (pet) => {
    try {
      const adoptionData = {
        user_id: user.id,
        pet_id: pet.id,
        application_data: {
          source: 'favorites',
          pet_name: pet.name,
          timestamp: new Date().toISOString()
        }
      };

      await apiService.createAdoption(adoptionData);
      alert(`Adoption request for ${pet.name} submitted successfully! We will review your application and contact you soon.`);
    } catch (err) {
      console.error('Error submitting adoption request:', err);
      alert('Failed to submit adoption request. Please try again.');
    }
  };

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h2>Loading your favorites...</h2>
          <div style={{ fontSize: '2rem', margin: '20px 0' }}>❤️</div>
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
          <button className="btn" onClick={fetchFavorites}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h2 className="center">My Favorite Pets ❤️</h2>
      
      {favorites.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <div style={{ fontSize: '4rem', margin: '20px 0' }}>💔</div>
          <h3>No favorites yet</h3>
          <p>Start browsing pets and add them to your favorites by clicking the heart icon!</p>
          <button className="btn" onClick={() => navigate('/adopt')}>
            Find Pets to Love
          </button>
        </div>
      ) : (
        <>
          <p className="center small" style={{ marginBottom: '30px' }}>
            You have {favorites.length} favorite {favorites.length === 1 ? 'pet' : 'pets'}
          </p>
          
          <div className="pets-grid">
            {favorites.map((favorite) => {
              const pet = favorite.pets || favorite.pet || {};
              return (
                <div className="pet-card" key={favorite.id} style={{ position: 'relative' }}>
                  {/* Remove from favorites button */}
                  <button
                    onClick={() => removeFavorite(favorite.pet_id)}
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: 'rgba(255,255,255,0.9)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '35px',
                      height: '35px',
                      cursor: 'pointer',
                      fontSize: '1.2rem',
                      zIndex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    title="Remove from favorites"
                  >
                    ❤️
                  </button>

                  <img 
                    src={pet.image_urls?.[0] || ds1} 
                    alt={pet.name || 'Pet'}
                    onError={(e) => {
                      e.target.src = ds1; // Fallback image
                    }}
                  />
                  
                  <div className="pet-info">
                    <h3>{pet.name || 'Unknown'}</h3>
                    
                    {pet.age_years && (
                      <div style={{ marginBottom: '8px' }}>
                        <span style={{ 
                          backgroundColor: 'var(--accent)', 
                          color: 'white', 
                          padding: '2px 6px', 
                          borderRadius: '10px', 
                          fontSize: '0.8rem',
                          marginRight: '5px'
                        }}>
                          {pet.age_years} {pet.age_years === 1 ? 'year' : 'years'}
                        </span>
                        {pet.size && (
                          <span style={{ 
                            backgroundColor: 'var(--accent-2)', 
                            color: 'white', 
                            padding: '2px 6px', 
                            borderRadius: '10px', 
                            fontSize: '0.8rem',
                            marginRight: '5px'
                          }}>
                            {pet.size}
                          </span>
                        )}
                        {pet.gender && (
                          <span style={{ 
                            backgroundColor: pet.gender === 'male' ? '#2196f3' : '#e91e63', 
                            color: 'white', 
                            padding: '2px 6px', 
                            borderRadius: '10px', 
                            fontSize: '0.8rem'
                          }}>
                            {pet.gender}
                          </span>
                        )}
                      </div>
                    )}

                    {pet.vaccination_status && (
                      <p><strong>Vaccination:</strong> {pet.vaccination_status === "Up to date" ? "✅ Up to date" : "⚠️ Needs update"}</p>
                    )}
                    
                    {pet.description && (
                      <p><strong>Personality:</strong> {pet.description}</p>
                    )}
                    
                    {pet.special_needs && (
                      <p><strong>Special Needs:</strong> {pet.special_needs}</p>
                    )}
                    
                    {(pet.good_with_kids || pet.good_with_dogs || pet.good_with_cats) && (
                      <div style={{ margin: '8px 0', fontSize: '0.9rem' }}>
                        <div>Good with: 
                          {pet.good_with_kids && <span style={{ marginLeft: '5px' }}>👶 Kids</span>}
                          {pet.good_with_dogs && <span style={{ marginLeft: '5px' }}>🐕 Dogs</span>}
                          {pet.good_with_cats && <span style={{ marginLeft: '5px' }}>🐱 Cats</span>}
                        </div>
                      </div>
                    )}

                    {pet.adoption_fee && (
                      <p style={{ fontWeight: 'bold', color: 'var(--accent)', marginTop: '10px' }}>
                        Adoption Fee: LKR {pet.adoption_fee.toLocaleString()}
                      </p>
                    )}

                    {favorite.notes && (
                      <div style={{ 
                        backgroundColor: '#f8f9fa', 
                        padding: '8px', 
                        borderRadius: '5px', 
                        marginTop: '10px',
                        fontSize: '0.9rem'
                      }}>
                        <strong>Your notes:</strong> {favorite.notes}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                      <button 
                        className="btn" 
                        onClick={() => handleAdoptionRequest(pet)}
                        style={{ flex: 1 }}
                      >
                        Request to Adopt
                      </button>
                      <button 
                        className="btn secondary" 
                        onClick={() => removeFavorite(favorite.pet_id)}
                        style={{ padding: '8px 12px' }}
                        title="Remove from favorites"
                      >
                        💔
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: 'center', marginTop: '40px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
            <h3>Ready to adopt?</h3>
            <p>Take the next step and submit an adoption application for your favorite pets!</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '15px' }}>
              <button className="btn" onClick={() => navigate('/adopt')}>
                Start Adoption Process
              </button>
              <button className="btn secondary" onClick={() => navigate('/my-adoptions')}>
                View My Applications
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}