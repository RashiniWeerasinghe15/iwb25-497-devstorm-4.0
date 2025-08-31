import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import apiService from '../services/api';
import ds1 from '../images/ds1.jpg';
import ds2 from '../images/ds2.jpeg';
import ds3 from '../images/ds3.jpg';
import ds4 from '../images/ds4.jpg';

export default function SuggestedPets() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const form = location.state?.form || {};
  
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState(new Set());
  const [adoptionRequests, setAdoptionRequests] = useState(new Set());

  // Fallback pets data for demo purposes
  const fallbackPets = [
    {id:1,name:"Bella",image_urls:[ds1],vaccination_status:"Up to date",description:"Friendly, loves kids",special_needs:"None",gender:"female",age_years:1,size:"small",good_with_kids:true,good_with_dogs:true,good_with_cats:true,adoption_fee:15000,status:"available"},
    {id:2,name:"Max",image_urls:[ds2],vaccination_status:"Up to date",description:"Energetic, loves outdoor play",special_needs:"Blind in one eye",gender:"male",age_years:3,size:"medium",good_with_kids:true,good_with_dogs:true,good_with_cats:false,adoption_fee:20000,status:"available"},
    {id:3,name:"Luna",image_urls:[ds3],vaccination_status:"Needs update",description:"Calm, affectionate",special_needs:"None",gender:"female",age_years:4,size:"medium",good_with_kids:false,good_with_dogs:false,good_with_cats:true,adoption_fee:18000,status:"available"},
    {id:4,name:"Charlie",image_urls:[ds4],vaccination_status:"Up to date",description:"Protective, loyal",special_needs:"Minor hip issue",gender:"male",age_years:8,size:"large",good_with_kids:false,good_with_dogs:true,good_with_cats:false,adoption_fee:12000,status:"available"},
    {id:5,name:"Rocky",image_urls:[ds2],vaccination_status:"Up to date",description:"Playful, good with kids",special_needs:"None",gender:"male",age_years:2,size:"small",good_with_kids:true,good_with_dogs:true,good_with_cats:true,adoption_fee:16000,status:"available"},
    {id:6,name:"Daisy",image_urls:[ds1],vaccination_status:"Needs update",description:"Shy, calm",special_needs:"Deaf",gender:"female",age_years:5,size:"medium",good_with_kids:false,good_with_dogs:false,good_with_cats:false,adoption_fee:10000,status:"available"},
    {id:7,name:"Cooper",image_urls:[ds3],vaccination_status:"Up to date",description:"Loyal, loves running",special_needs:"None",gender:"male",age_years:3,size:"medium",good_with_kids:true,good_with_dogs:true,good_with_cats:false,adoption_fee:17000,status:"available"},
    {id:8,name:"Molly",image_urls:[ds4],vaccination_status:"Up to date",description:"Friendly, loves attention",special_needs:"Blind",gender:"female",age_years:7,size:"large",good_with_kids:true,good_with_dogs:true,good_with_cats:true,adoption_fee:8000,status:"available"},
    {id:9,name:"Toby",image_urls:[ds3],vaccination_status:"Needs update",description:"Energetic, curious",special_needs:"None",gender:"male",age_years:1,size:"small",good_with_kids:true,good_with_dogs:true,good_with_cats:false,adoption_fee:14000,status:"available"},
    {id:10,name:"Lucy",image_urls:[ds4],vaccination_status:"Up to date",description:"Affectionate, loves cuddles",special_needs:"None",gender:"female",age_years:2,size:"small",good_with_kids:true,good_with_dogs:false,good_with_cats:true,adoption_fee:15000,status:"available"}
  ];

  useEffect(() => {
    fetchPets();
    if (isAuthenticated && user) {
      fetchUserFavorites();
    }
  }, [isAuthenticated, user]);

  const fetchPets = async () => {
    try {
      setLoading(true);
      
      // Build search parameters based on form data
      const searchParams = {};
      
      if (form.preferred_species && form.preferred_species !== 'any') {
        searchParams.species = form.preferred_species;
      }
      
      if (form.preferred_gender && form.preferred_gender !== 'any') {
        searchParams.gender = form.preferred_gender;
      }
      
      if (form.preferred_size && form.preferred_size !== 'any') {
        searchParams.size = form.preferred_size;
      }
      
      if (form.good_with_kids_required) {
        searchParams.good_with_kids = true;
      }
      
      // Try to fetch from API, fallback to demo data
      try {
        const response = await apiService.searchPets(searchParams);
        if (response && response.length > 0) {
          setPets(response);
        } else {
          // Use fallback data and apply filtering
          setPets(filterFallbackPets(fallbackPets));
        }
      } catch (apiError) {
        console.warn('API not available, using fallback data:', apiError);
        setPets(filterFallbackPets(fallbackPets));
      }
      
    } catch (err) {
      console.error('Error fetching pets:', err);
      setError('Failed to load pets. Please try again.');
      setPets(filterFallbackPets(fallbackPets));
    } finally {
      setLoading(false);
    }
  };

  const filterFallbackPets = (petsData) => {
    return petsData.filter(pet => {
      // Gender filter
      if (form.preferred_gender && form.preferred_gender !== "any" && pet.gender !== form.preferred_gender) return false;

      // Age filter
      if (form.preferred_age && form.preferred_age !== "any") {
        if (form.preferred_age === "young" && pet.age_years > 2) return false;
        if (form.preferred_age === "adult" && (pet.age_years < 2 || pet.age_years > 7)) return false;
        if (form.preferred_age === "senior" && pet.age_years < 7) return false;
      }

      // Size filter
      if (form.preferred_size && form.preferred_size !== "any" && pet.size !== form.preferred_size) return false;

      // Special needs filter
      if (!form.special_needs_ok && pet.special_needs !== "None") return false;

      // Kids filter
      if (form.good_with_kids_required && !pet.good_with_kids) return false;

      // Other pets filter
      if (form.good_with_pets_required && !pet.good_with_dogs && !pet.good_with_cats) return false;

      // Housing filter
      if (form.housing_type === "apartment" && pet.size === "large") return false;

      return true;
    });
  };

  const fetchUserFavorites = async () => {
    try {
      const userFavorites = await apiService.getUserFavorites(user.id);
      const favoriteIds = new Set(userFavorites.map(fav => fav.pet_id));
      setFavorites(favoriteIds);
    } catch (err) {
      console.error('Error fetching favorites:', err);
    }
  };

  const toggleFavorite = async (petId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      if (favorites.has(petId)) {
        await apiService.removeFromFavorites(user.id, petId);
        setFavorites(prev => {
          const newSet = new Set(prev);
          newSet.delete(petId);
          return newSet;
        });
      } else {
        await apiService.addToFavorites({ user_id: user.id, pet_id: petId });
        setFavorites(prev => new Set([...prev, petId]));
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleAdoptionRequest = async (pet) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const adoptionData = {
        user_id: user.id,
        pet_id: pet.id,
        application_data: form
      };

      await apiService.createAdoption(adoptionData);
      setAdoptionRequests(prev => new Set([...prev, pet.id]));
      
      alert(`Adoption request for ${pet.name} submitted successfully! We will review your application and contact you soon. Thank you for your kindness ❤️`);
    } catch (err) {
      console.error('Error submitting adoption request:', err);
      alert('Failed to submit adoption request. Please try again.');
    }
  };

  const getCompatibilityScore = (pet) => {
    let score = 0;
    let maxScore = 0;

    // Gender preference
    maxScore += 10;
    if (!form.preferred_gender || form.preferred_gender === 'any' || pet.gender === form.preferred_gender) {
      score += 10;
    }

    // Age preference
    maxScore += 15;
    if (!form.preferred_age || form.preferred_age === 'any') {
      score += 15;
    } else {
      if (form.preferred_age === "young" && pet.age_years <= 2) score += 15;
      else if (form.preferred_age === "adult" && pet.age_years > 2 && pet.age_years <= 7) score += 15;
      else if (form.preferred_age === "senior" && pet.age_years > 7) score += 15;
    }

    // Size preference
    maxScore += 10;
    if (!form.preferred_size || form.preferred_size === 'any' || pet.size === form.preferred_size) {
      score += 10;
    }

    // Kids compatibility
    maxScore += 20;
    if (form.has_children && pet.good_with_kids) {
      score += 20;
    } else if (!form.has_children) {
      score += 15;
    }

    // Other pets compatibility
    maxScore += 15;
    if (form.has_other_pets && (pet.good_with_dogs || pet.good_with_cats)) {
      score += 15;
    } else if (!form.has_other_pets) {
      score += 15;
    }

    // Special needs
    maxScore += 10;
    if (form.special_needs_ok || pet.special_needs === "None") {
      score += 10;
    }

    return Math.round((score / maxScore) * 100);
  };

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h2>Finding your perfect matches...</h2>
          <div style={{ fontSize: '2rem', margin: '20px 0' }}>🐾</div>
          <p>Please wait while we search for pets that match your preferences.</p>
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
          <button className="btn" onClick={fetchPets}>Try Again</button>
        </div>
      </div>
    );
  }

  // Sort pets by compatibility score
  const sortedPets = pets
    .map(pet => ({ ...pet, compatibilityScore: getCompatibilityScore(pet) }))
    .sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  return (
    <div className="container">
      <h2 className="center">Your Perfect Pet Matches</h2>
      
      {Object.keys(form).length > 0 && (
        <div style={{
          backgroundColor: '#f8f9fa',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          <p className="small">
            Based on your preferences: {form.preferred_species || 'any species'},
            {form.preferred_size !== 'any' ? ` ${form.preferred_size} size,` : ''}
            {form.preferred_gender !== 'any' ? ` ${form.preferred_gender},` : ''}
            {form.has_children ? ' good with children,' : ''}
            {form.has_other_pets ? ' good with other pets,' : ''}
            {form.special_needs_ok ? ' open to special needs' : ''}
          </p>
        </div>
      )}

      {sortedPets.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h3>No pets match your current preferences 😢</h3>
          <p>Try adjusting your preferences or check back later for new arrivals!</p>
          <button className="btn" onClick={() => navigate('/adopt')}>
            Update Preferences
          </button>
        </div>
      ) : (
        <div className="pets-grid">
          {sortedPets.map((pet) => (
            <div className="pet-card" key={pet.id} style={{ position: 'relative' }}>
              {/* Compatibility Badge */}
              <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                backgroundColor: pet.compatibilityScore >= 80 ? '#4caf50' : pet.compatibilityScore >= 60 ? '#ff9800' : '#757575',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                zIndex: 1
              }}>
                {pet.compatibilityScore}% match
              </div>

              {/* Favorite Button */}
              {isAuthenticated && (
                <button
                  onClick={() => toggleFavorite(pet.id)}
                  style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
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
                >
                  {favorites.has(pet.id) ? '❤️' : '🤍'}
                </button>
              )}

              <img
                src={pet.image_urls?.[0] || pet.img || ds1}
                alt={pet.name}
                onError={(e) => {
                  e.target.src = ds1; // Fallback image
                }}
              />
              
              <div className="pet-info">
                <h3>{pet.name}</h3>
                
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
                  <span style={{
                    backgroundColor: pet.gender === 'male' ? '#2196f3' : '#e91e63',
                    color: 'white',
                    padding: '2px 6px',
                    borderRadius: '10px',
                    fontSize: '0.8rem'
                  }}>
                    {pet.gender}
                  </span>
                </div>

                <p><strong>Vaccination:</strong> {pet.vaccination_status === "Up to date" ? "✅ Up to date" : "⚠️ Needs update"}</p>
                <p><strong>Personality:</strong> {pet.description || pet.behavior}</p>
                <p><strong>Special Needs:</strong> {pet.special_needs || "None"}</p>
                
                <div style={{ margin: '8px 0', fontSize: '0.9rem' }}>
                  <div>Good with:
                    {pet.good_with_kids && <span style={{ marginLeft: '5px' }}>👶 Kids</span>}
                    {pet.good_with_dogs && <span style={{ marginLeft: '5px' }}>🐕 Dogs</span>}
                    {pet.good_with_cats && <span style={{ marginLeft: '5px' }}>🐱 Cats</span>}
                  </div>
                </div>

                <p style={{ fontWeight: 'bold', color: 'var(--accent)', marginTop: '10px' }}>
                  Adoption Fee: LKR {pet.adoption_fee?.toLocaleString() || '15,000'}
                </p>

                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button
                    className="btn"
                    onClick={() => handleAdoptionRequest(pet)}
                    disabled={adoptionRequests.has(pet.id)}
                    style={{
                      flex: 1,
                      opacity: adoptionRequests.has(pet.id) ? 0.7 : 1,
                      cursor: adoptionRequests.has(pet.id) ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {adoptionRequests.has(pet.id) ? 'Request Sent ✓' : 'Request to Adopt'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {sortedPets.length > 0 && (
        <div style={{ textAlign: 'center', marginTop: '40px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <h3>Didn't find the perfect match?</h3>
          <p>Don't worry! New pets arrive regularly. You can also:</p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '15px' }}>
            <button className="btn secondary" onClick={() => navigate('/adopt')}>
              Update Your Preferences
            </button>
            <button className="btn secondary" onClick={() => navigate('/contact')}>
              Contact Us for Help
            </button>
            {isAuthenticated && (
              <button className="btn secondary" onClick={() => navigate('/favorites')}>
                View Your Favorites
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

