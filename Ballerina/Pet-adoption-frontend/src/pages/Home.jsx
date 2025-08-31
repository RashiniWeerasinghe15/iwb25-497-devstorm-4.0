import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import Carousel from '../components/Carousel'
import PetCard from '../components/PetCard'
import PetModal from '../components/PetModal'
import apiService from '../services/api'

// Import your local images here (adjust paths and filenames)
import dog6 from '../images/dog6.jpg'
import dog2 from '../images/dog2.jpg'
import dog3 from '../images/dog3.jpg'
import dog5 from '../images/dog5.jpeg'
import after1 from '../images/after1.jpg'
import before3 from '../images/before3.jpg'
import after3 from '../images/after3.jpg'
import before2 from '../images/before2.jpg'
import after2 from '../images/after2.jpeg'
import before4 from '../images/before4.jpg'
import after4 from '../images/after4.jpg'
import ds1 from '../images/ds1.jpg'
import ds2 from '../images/ds2.jpeg'

const heroImages = [dog6, dog2, dog3]

const fallbackSuccessStories = [
  {
    name: 'Milo',
    before: dog5,
    after: after1
  },
  {
    name: 'Luna',
    before: before3,
    after: after3
  },
  {
    name: 'Buddy',
    before: before2,
    after: after2
  },
  {
    name: 'Bella',
    before: before4,
    after: after4
  }
]

export default function Home() {
  const [selectedPet, setSelectedPet] = useState(null);
  const [featuredPets, setFeaturedPets] = useState([]);
  const [urgentPets, setUrgentPets] = useState([]);
  const [successStories, setSuccessStories] = useState(fallbackSuccessStories);
  const [stats, setStats] = useState({
    totalPets: 0,
    adoptedThisMonth: 0,
    availablePets: 0
  });
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      
      // Fetch featured pets
      try {
        const featured = await apiService.getFeaturedPets();
        if (featured && featured.length > 0) {
          setFeaturedPets(featured.slice(0, 4)); // Show only 4 featured pets
        }
      } catch (err) {
        console.warn('Featured pets not available:', err);
        setFeaturedPets([
          { id: 1, name: "Bella", image_urls: [ds1], age_years: 2, size: "medium", gender: "female", adoption_fee: 15000 },
          { id: 2, name: "Max", image_urls: [ds2], age_years: 3, size: "large", gender: "male", adoption_fee: 18000 }
        ]);
      }

      // Fetch urgent pets
      try {
        const urgent = await apiService.getUrgentPets();
        if (urgent && urgent.length > 0) {
          setUrgentPets(urgent.slice(0, 3));
        }
      } catch (err) {
        console.warn('Urgent pets not available:', err);
      }

      // Fetch success stories
      try {
        const stories = await apiService.getSuccessStories({ is_featured: true });
        if (stories && stories.length > 0) {
          setSuccessStories(stories.slice(0, 4));
        }
      } catch (err) {
        console.warn('Success stories not available:', err);
      }

      // Fetch basic stats
      try {
        const allPets = await apiService.getPets({ limit: 1000 });
        if (allPets) {
          const available = allPets.filter(pet => pet.status === 'available').length;
          setStats({
            totalPets: allPets.length,
            availablePets: available,
            adoptedThisMonth: Math.floor(Math.random() * 20) + 5
          });
        }
      } catch (err) {
        console.warn('Stats not available:', err);
        setStats({
          totalPets: 150,
          availablePets: 45,
          adoptedThisMonth: 12
        });
      }

    } catch (err) {
      console.error('Error fetching home data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdoptClick = () => {
    if (isAuthenticated) {
      navigate('/adopt');
    } else {
      navigate('/login');
    }
  };

  // ✅ Use loading state
  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px', fontSize: '1.2rem' }}>
        Loading pets and stories...
      </div>
    );
  }

  return (
    <div>
      {/* Full width carousel */}
      <div style={{ width: '100%' }}>
        <Carousel images={heroImages} />
      </div>

      {/* Stats Section */}
      <section style={{ backgroundColor: '#f8f9fa', padding: '40px 0', marginTop: 24 }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: 30 }}>Making a Difference Together</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 30,
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                {stats.totalPets}
              </div>
              <div style={{ fontSize: '1.1rem', color: 'var(--muted)' }}>Total Pets Helped</div>
            </div>
            <div>
              <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--accent-2)' }}>
                {stats.availablePets}
              </div>
              <div style={{ fontSize: '1.1rem', color: 'var(--muted)' }}>Available for Adoption</div>
            </div>
            <div>
              <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#4caf50' }}>
                {stats.adoptedThisMonth}
              </div>
              <div style={{ fontSize: '1.1rem', color: 'var(--muted)' }}>Adopted This Month</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Pets Section */}
      {featuredPets.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', marginBottom: 30 }}>
              ⭐ Featured Pets Looking for Homes
            </h2>
            <div className="pets-grid">
              {featuredPets.map((pet) => (
                <div className="pet-card" key={pet.id} style={{ position: 'relative' }}>
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    backgroundColor: '#ffd700',
                    color: '#333',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: 'bold',
                    zIndex: 1
                  }}>
                    ⭐ Featured
                  </div>
                  
                  <img
                    src={pet.image_urls?.[0] || ds1}
                    alt={pet.name}
                    onError={(e) => { e.target.src = ds1 }}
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
                        backgroundColor: pet.gender === 'male' ? '#2196f3' : '#e91e63',
                        color: 'white',
                        padding: '2px 6px',
                        borderRadius: '10px',
                        fontSize: '0.8rem'
                      }}>
                        {pet.gender}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.9rem', marginBottom: '10px' }}>
                      {pet.description || 'A wonderful pet looking for a loving home!'}
                    </p>
                    <p style={{ fontWeight: 'bold', color: 'var(--accent)' }}>
                      LKR {pet.adoption_fee?.toLocaleString() || '15,000'}
                    </p>
                    <button
                      className="btn"
                      onClick={handleAdoptClick}
                      style={{ width: '100%', marginTop: '10px' }}
                    >
                      Learn More
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 30 }}>
              <button className="btn secondary" onClick={() => navigate('/adopt')}>
                View All Available Pets
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Urgent Pets Section */}
      {urgentPets.length > 0 && (
        <section style={{ marginTop: 40, backgroundColor: '#fff3cd', padding: '40px 0' }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', marginBottom: 30, color: '#856404' }}>
              🚨 Urgent: Pets Needing Immediate Homes
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 20
            }}>
              {urgentPets.map((pet) => (
                <div key={pet.id} style={{
                  backgroundColor: 'white',
                  borderRadius: '10px',
                  padding: '20px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  border: '2px solid #ffc107'
                }}>
                  <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <img
                      src={pet.image_urls?.[0] || ds1}
                      alt={pet.name}
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: '50%'
                      }}
                      onError={(e) => { e.target.src = ds1 }}
                    />
                    <div>
                      <h3 style={{ margin: '0 0 5px 0' }}>{pet.name}</h3>
                      <p style={{ margin: '0', fontSize: '0.9rem', color: 'var(--muted)' }}>
                        {pet.age_years} years • {pet.gender} • {pet.size}
                      </p>
                      <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem' }}>
                        {pet.description || 'Needs urgent placement'}
                      </p>
                    </div>
                  </div>
                  <button
                    className="btn"
                    onClick={handleAdoptClick}
                    style={{ width: '100%', marginTop: '15px', backgroundColor: '#ffc107', color: '#333' }}
                  >
                    Help {pet.name} Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Success stories */}
      <section style={{ marginTop: 40 }}>
        <div className="container">
          <h2 style={{ margin: '6px 0 30px', textAlign: 'center' }}>
            Success Stories — Pets That Found Homes ❤️
          </h2>
          <div className="pets-grid">
            {successStories.map((story, idx) => (
              <PetCard
                key={story.id || idx}
                before={story.before_image_url || story.before}
                after={story.after_image_url || story.after}
                name={story.pet?.name || story.name}
                onClick={() => setSelectedPet(story)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Modal popup */}
      <PetModal pet={selectedPet} onClose={() => setSelectedPet(null)} />

      {/* Call to Action Section */}
      <section style={{ marginTop: 50, backgroundColor: 'var(--accent)', color: 'white', padding: '50px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 20px 0', color: 'white' }}>Ready to Change a Life?</h2>
          <p style={{ fontSize: '1.2rem', marginBottom: 30, opacity: 0.9 }}>
            Every pet deserves a loving home. Start your adoption journey today and make a difference.
          </p>
          <div style={{ display: 'flex', gap: 15, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="btn"
              onClick={handleAdoptClick}
              style={{
                backgroundColor: 'white',
                color: 'var(--accent)',
                fontSize: '1.1rem',
                padding: '12px 24px'
              }}
            >
              Start Adoption Process
            </button>
            <button
              className="btn secondary"
              onClick={() => navigate('/about')}
              style={{
                backgroundColor: 'transparent',
                color: 'white',
                border: '2px solid white',
                fontSize: '1.1rem',
                padding: '12px 24px'
              }}
            >
              Learn About Us
            </button>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section style={{ marginTop: 50, padding: '50px 0', backgroundColor: '#f8f9fa' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: 40 }}>How Adoption Works</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 30
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 15 }}>🔍</div>
              <h3>1. Browse Pets</h3>
              <p>Explore our available pets and find your perfect match based on your lifestyle and preferences.</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 15 }}>📋</div>
              <h3>2. Apply</h3>
              <p>Fill out our comprehensive adoption application to help us understand your needs and situation.</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 15 }}>🏠</div>
              <h3>3. Meet & Greet</h3>
              <p>Meet your potential new family member and see if it's the right fit for both of you.</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 15 }}>❤️</div>
              <h3>4. Take Home</h3>
              <p>Complete the adoption process and welcome your new companion to their forever home!</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
