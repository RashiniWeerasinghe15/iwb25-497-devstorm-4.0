import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PetCard from '../components/PetCard';
import PetModal from '../components/PetModal';
import { getPets } from '../services/api';
import ds1 from '../images/ds1.jpg';
import ds2 from '../images/ds2.jpeg';
import ds3 from '../images/ds3.jpg';
import ds4 from '../images/ds4.jpg';
import dog2 from '../images/dog2.jpg';
import dog3 from '../images/dog3.jpg';
import dog5 from '../images/dog5.jpeg';
import dog6 from '../images/dog6.jpg';
import dog7 from '../images/dog7.jpg';
import dg8 from '../images/dg8.jpg';

const SuggestedPets = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPet, setSelectedPet] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({});

  // Fallback pets data
  const fallbackPets = [
    {id:1,name:"Bella",image_urls:[ds1],vaccination_status:"Up to date",description:"Friendly, loves kids",special_needs:"None",gender:"female",age_years:1,size:"small",good_with_kids:true,good_with_dogs:true,good_with_cats:true,adoption_fee:15000,status:"available"},
    {id:2,name:"Max",image_urls:[dog2],vaccination_status:"Up to date",description:"Energetic, loves outdoor play",special_needs:"Blind in one eye",gender:"male",age_years:3,size:"medium",good_with_kids:true,good_with_dogs:true,good_with_cats:false,adoption_fee:20000,status:"available"},
    {id:3,name:"Luna",image_urls:[dog3],vaccination_status:"Needs update",description:"Calm, affectionate",special_needs:"None",gender:"female",age_years:2,size:"small",good_with_kids:true,good_with_dogs:true,good_with_cats:true,adoption_fee:18000,status:"available"},
    {id:4,name:"Rocky",image_urls:[ds2],vaccination_status:"Up to date",description:"Playful, great with children",special_needs:"None",gender:"male",age_years:4,size:"large",good_with_kids:true,good_with_dogs:true,good_with_cats:false,adoption_fee:25000,status:"available"},
    {id:5,name:"Daisy",image_urls:[ds3],vaccination_status:"Up to date",description:"Sweet and gentle",special_needs:"None",gender:"female",age_years:1,size:"medium",good_with_kids:true,good_with_dogs:true,good_with_cats:true,adoption_fee:17000,status:"available"},
    {id:6,name:"Buddy",image_urls:[ds4],vaccination_status:"Needs update",description:"Loyal companion",special_needs:"None",gender:"male",age_years:5,size:"large",good_with_kids:true,good_with_dogs:true,good_with_cats:true,adoption_fee:22000,status:"available"}
  ];

  useEffect(() => {
    if (location.state?.formData) {
      const formData = location.state.formData;
      const newFilters = {};
      
      // Convert form data to API filters
      if (formData.household?.children) {
        newFilters.good_with_kids = true;
      }
      if (formData.household?.other_pets?.includes('dogs')) {
        newFilters.good_with_dogs = true;
      }
      if (formData.household?.other_pets?.includes('cats')) {
        newFilters.good_with_cats = true;
      }
      if (formData.preferences?.size) {
        newFilters.size = formData.preferences.size;
      }
      if (formData.preferences?.age_range) {
        const [min, max] = formData.preferences.age_range.split('-');
        newFilters.min_age = parseInt(min);
        newFilters.max_age = parseInt(max);
      }
      
      setFilters(newFilters);
      fetchSuggestedPets(newFilters);
    } else {
      // If no form data, show all available pets
      fetchSuggestedPets({});
    }
  }, [location.state]);

  const fetchSuggestedPets = async (filterParams) => {
    try {
      setLoading(true);
      const response = await getPets(filterParams);
      if (response.ok) {
        const data = await response.json();
        setPets(data.length > 0 ? data : fallbackPets);
      } else {
        // Fallback to sample data if API fails
        setPets(fallbackPets);
      }
    } catch (error) {
      console.error('Error fetching suggested pets:', error);
      setPets(fallbackPets);
    } finally {
      setLoading(false);
    }
  };

  const handlePetClick = (pet) => {
    setSelectedPet(pet);
    setShowModal(true);
  };

  const handleAdopt = (pet) => {
    navigate('/adopt', { 
      state: { 
        selectedPet: pet,
        formData: location.state?.formData 
      } 
    });
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPet(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Finding perfect pets for you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Suggested Pets for You
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Based on your preferences, we've found these wonderful pets that would be a great match for your family.
          </p>
        </div>

        {pets.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🐾</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              No matches found
            </h2>
            <p className="text-gray-600 mb-6">
              We couldn't find pets matching your current preferences.
            </p>
            <button
              onClick={() => navigate('/adopt')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Adjust Your Preferences
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {pets.map((pet) => (
                <PetCard
                  key={pet.id}
                  pet={pet}
                  onClick={() => handlePetClick(pet)}
                  onAdopt={() => handleAdopt(pet)}
                />
              ))}
            </div>

            <div className="text-center">
              <button
                onClick={() => navigate('/adopt')}
                className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors mr-4"
              >
                Start New Search
              </button>
              <button
                onClick={() => navigate('/')}
                className="bg-gray-600 text-white px-8 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Back to Home
              </button>
            </div>
          </>
        )}
      </div>

      {showModal && selectedPet && (
        <PetModal
          pet={selectedPet}
          onClose={handleCloseModal}
          onAdopt={() => handleAdopt(selectedPet)}
        />
      )}
    </div>
  );
};

export default SuggestedPets;
