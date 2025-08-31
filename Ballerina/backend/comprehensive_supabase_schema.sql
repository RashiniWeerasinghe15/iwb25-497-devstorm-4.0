-- =====================================================
-- COMPREHENSIVE PET ADOPTION SYSTEM DATABASE SCHEMA
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- CORE TABLES
-- =====================================================

-- Enhanced profiles table with additional fields
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  username TEXT UNIQUE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  website TEXT,
  bio TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'shelter', 'volunteer')),
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT DEFAULT 'Sri Lanka',
  date_of_birth DATE,
  occupation TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  housing_type TEXT CHECK (housing_type IN ('apartment', 'house', 'condo', 'other')),
  has_yard BOOLEAN DEFAULT FALSE,
  has_fence BOOLEAN DEFAULT FALSE,
  rent_or_own TEXT CHECK (rent_or_own IN ('rent', 'own')),
  landlord_permission BOOLEAN,
  household_members INTEGER DEFAULT 1,
  has_children BOOLEAN DEFAULT FALSE,
  children_ages TEXT,
  has_other_pets BOOLEAN DEFAULT FALSE,
  other_pets_description TEXT,
  experience_with_pets TEXT,
  veterinarian_name TEXT,
  veterinarian_phone TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enhanced pets table with comprehensive pet information
CREATE TABLE IF NOT EXISTS pets (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  name TEXT NOT NULL,
  species TEXT NOT NULL CHECK (species IN ('dog', 'cat', 'bird', 'rabbit', 'hamster', 'guinea_pig', 'fish', 'reptile', 'other')),
  breed TEXT,
  mixed_breed BOOLEAN DEFAULT FALSE,
  age_years INTEGER,
  age_months INTEGER,
  gender TEXT CHECK (gender IN ('male', 'female', 'unknown')),
  size TEXT CHECK (size IN ('extra_small', 'small', 'medium', 'large', 'extra_large')),
  weight DECIMAL(5,2),
  color TEXT,
  markings TEXT,
  description TEXT,
  personality_traits TEXT[],
  medical_history TEXT,
  current_medications TEXT,
  vaccination_status TEXT,
  vaccination_date DATE,
  spayed_neutered BOOLEAN DEFAULT FALSE,
  spay_neuter_date DATE,
  microchipped BOOLEAN DEFAULT FALSE,
  microchip_number TEXT,
  house_trained BOOLEAN DEFAULT FALSE,
  crate_trained BOOLEAN DEFAULT FALSE,
  leash_trained BOOLEAN DEFAULT FALSE,
  special_needs TEXT,
  dietary_restrictions TEXT,
  energy_level TEXT CHECK (energy_level IN ('low', 'medium', 'high', 'very_high')),
  exercise_needs TEXT CHECK (exercise_needs IN ('low', 'medium', 'high')),
  good_with_kids BOOLEAN,
  good_with_dogs BOOLEAN,
  good_with_cats BOOLEAN,
  good_with_other_pets BOOLEAN,
  apartment_friendly BOOLEAN,
  requires_yard BOOLEAN DEFAULT FALSE,
  noise_level TEXT CHECK (noise_level IN ('quiet', 'moderate', 'loud')),
  grooming_needs TEXT CHECK (grooming_needs IN ('low', 'medium', 'high')),
  training_level TEXT CHECK (training_level IN ('none', 'basic', 'intermediate', 'advanced')),
  adoption_fee DECIMAL(10,2) DEFAULT 0.00,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'pending', 'adopted', 'unavailable', 'medical_hold', 'behavioral_hold')),
  intake_date DATE,
  intake_reason TEXT,
  previous_owner_info TEXT,
  surrender_reason TEXT,
  foster_needed BOOLEAN DEFAULT FALSE,
  urgent BOOLEAN DEFAULT FALSE,
  featured BOOLEAN DEFAULT FALSE,
  image_urls TEXT[],
  video_urls TEXT[],
  shelter_id UUID REFERENCES profiles(id),
  foster_id UUID REFERENCES profiles(id),
  location TEXT,
  story TEXT,
  likes TEXT[],
  dislikes TEXT[],
  ideal_home_description TEXT
);

-- Enhanced adoptions table with comprehensive application data
CREATE TABLE IF NOT EXISTS adoptions (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  pet_id INTEGER REFERENCES pets(id) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'completed', 'cancelled')),
  application_data JSONB NOT NULL,
  priority_score INTEGER DEFAULT 0,
  interview_scheduled TIMESTAMP WITH TIME ZONE,
  interview_completed TIMESTAMP WITH TIME ZONE,
  interview_notes TEXT,
  home_visit_scheduled TIMESTAMP WITH TIME ZONE,
  home_visit_completed TIMESTAMP WITH TIME ZONE,
  home_visit_notes TEXT,
  reference_check_completed BOOLEAN DEFAULT FALSE,
  reference_check_notes TEXT,
  vet_check_completed BOOLEAN DEFAULT FALSE,
  vet_check_notes TEXT,
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES profiles(id),
  rejection_reason TEXT,
  rejection_date TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  adoption_fee_paid DECIMAL(10,2),
  payment_method TEXT,
  payment_date TIMESTAMP WITH TIME ZONE,
  contract_signed BOOLEAN DEFAULT FALSE,
  contract_date TIMESTAMP WITH TIME ZONE,
  follow_up_date TIMESTAMP WITH TIME ZONE,
  follow_up_completed BOOLEAN DEFAULT FALSE,
  follow_up_notes TEXT
);

-- Shelter applications table (enhanced)
CREATE TABLE IF NOT EXISTS shelter_applications (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  shelter_name TEXT NOT NULL,
  shelter_address TEXT NOT NULL,
  shelter_phone TEXT NOT NULL,
  shelter_email TEXT NOT NULL,
  shelter_website TEXT,
  tax_id TEXT,
  license_number TEXT,
  description TEXT,
  mission_statement TEXT,
  years_in_operation INTEGER,
  average_animals_per_month INTEGER,
  facility_type TEXT CHECK (facility_type IN ('shelter', 'rescue', 'sanctuary', 'foster_network')),
  capacity INTEGER,
  staff_count INTEGER,
  volunteer_count INTEGER,
  services_offered TEXT[],
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected')),
  documents_submitted BOOLEAN DEFAULT FALSE,
  insurance_verified BOOLEAN DEFAULT FALSE,
  license_verified BOOLEAN DEFAULT FALSE,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES profiles(id),
  approval_notes TEXT,
  rejection_reason TEXT
);

-- =====================================================
-- ADDITIONAL FEATURE TABLES
-- =====================================================

-- Pet images table (enhanced)
CREATE TABLE IF NOT EXISTS pet_images (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  pet_id INTEGER REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  is_primary BOOLEAN DEFAULT FALSE,
  caption TEXT,
  image_type TEXT CHECK (image_type IN ('profile', 'gallery', 'medical', 'before', 'after')),
  sort_order INTEGER DEFAULT 0
);

-- Favorites/Wishlist table
CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  pet_id INTEGER REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  notes TEXT,
  UNIQUE(user_id, pet_id)
);

-- Pet views/visits tracking
CREATE TABLE IF NOT EXISTS pet_views (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  pet_id INTEGER REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  ip_address INET,
  user_agent TEXT,
  session_id TEXT
);

-- Messages/Communication system
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sender_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  recipient_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  message_type TEXT DEFAULT 'general' CHECK (message_type IN ('general', 'adoption_inquiry', 'application_update', 'system')),
  related_pet_id INTEGER REFERENCES pets(id),
  related_adoption_id INTEGER REFERENCES adoptions(id),
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  parent_message_id INTEGER REFERENCES messages(id),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent'))
);

-- Events and appointments
CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT CHECK (event_type IN ('adoption_event', 'fundraiser', 'volunteer_training', 'pet_show', 'educational', 'other')),
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE,
  location TEXT,
  organizer_id UUID REFERENCES profiles(id),
  max_attendees INTEGER,
  registration_required BOOLEAN DEFAULT FALSE,
  registration_deadline TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'active' CHECK (status IN ('draft', 'active', 'cancelled', 'completed')),
  featured BOOLEAN DEFAULT FALSE,
  image_url TEXT
);

-- Event registrations
CREATE TABLE IF NOT EXISTS event_registrations (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  event_id INTEGER REFERENCES events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  registration_data JSONB,
  status TEXT DEFAULT 'registered' CHECK (status IN ('registered', 'attended', 'no_show', 'cancelled')),
  UNIQUE(event_id, user_id)
);

-- Donations tracking
CREATE TABLE IF NOT EXISTS donations (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  donor_id UUID REFERENCES auth.users ON DELETE SET NULL,
  donor_name TEXT,
  donor_email TEXT,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'LKR',
  donation_type TEXT CHECK (donation_type IN ('one_time', 'monthly', 'annual')),
  purpose TEXT CHECK (purpose IN ('general', 'medical', 'food', 'shelter_maintenance', 'specific_pet')),
  related_pet_id INTEGER REFERENCES pets(id),
  payment_method TEXT,
  payment_reference TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  is_anonymous BOOLEAN DEFAULT FALSE,
  tax_deductible BOOLEAN DEFAULT TRUE,
  receipt_sent BOOLEAN DEFAULT FALSE,
  thank_you_sent BOOLEAN DEFAULT FALSE
);

-- Volunteer applications and management
CREATE TABLE IF NOT EXISTS volunteer_applications (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  application_data JSONB NOT NULL,
  areas_of_interest TEXT[],
  availability TEXT,
  experience TEXT,
  background_check_completed BOOLEAN DEFAULT FALSE,
  background_check_date TIMESTAMP WITH TIME ZONE,
  orientation_completed BOOLEAN DEFAULT FALSE,
  orientation_date TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'inactive')),
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES profiles(id)
);

-- Volunteer hours tracking
CREATE TABLE IF NOT EXISTS volunteer_hours (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  volunteer_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  hours DECIMAL(4,2) NOT NULL,
  activity TEXT NOT NULL,
  description TEXT,
  supervisor_id UUID REFERENCES profiles(id),
  verified BOOLEAN DEFAULT FALSE,
  verified_at TIMESTAMP WITH TIME ZONE
);

-- Foster applications and management
CREATE TABLE IF NOT EXISTS foster_applications (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  application_data JSONB NOT NULL,
  foster_type TEXT CHECK (foster_type IN ('short_term', 'long_term', 'medical', 'maternity', 'emergency')),
  preferred_species TEXT[],
  max_animals INTEGER DEFAULT 1,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'inactive')),
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES profiles(id),
  home_visit_completed BOOLEAN DEFAULT FALSE,
  home_visit_date TIMESTAMP WITH TIME ZONE
);

-- Medical records for pets
CREATE TABLE IF NOT EXISTS medical_records (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  pet_id INTEGER REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  record_type TEXT CHECK (record_type IN ('vaccination', 'medical_exam', 'surgery', 'medication', 'injury', 'illness', 'other')),
  date DATE NOT NULL,
  veterinarian TEXT,
  clinic TEXT,
  description TEXT NOT NULL,
  treatment TEXT,
  medications TEXT,
  cost DECIMAL(10,2),
  follow_up_required BOOLEAN DEFAULT FALSE,
  follow_up_date DATE,
  documents TEXT[],
  created_by UUID REFERENCES profiles(id)
);

-- Pet behavior assessments
CREATE TABLE IF NOT EXISTS behavior_assessments (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  pet_id INTEGER REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  assessor_id UUID REFERENCES profiles(id),
  assessment_date DATE NOT NULL,
  assessment_type TEXT CHECK (assessment_type IN ('intake', 'follow_up', 'pre_adoption', 'post_adoption')),
  energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 5),
  sociability INTEGER CHECK (sociability BETWEEN 1 AND 5),
  trainability INTEGER CHECK (trainability BETWEEN 1 AND 5),
  anxiety_level INTEGER CHECK (anxiety_level BETWEEN 1 AND 5),
  aggression_level INTEGER CHECK (aggression_level BETWEEN 1 AND 5),
  notes TEXT,
  recommendations TEXT,
  suitable_for_adoption BOOLEAN DEFAULT TRUE
);

-- Success stories
CREATE TABLE IF NOT EXISTS success_stories (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  pet_id INTEGER REFERENCES pets(id) NOT NULL,
  adopter_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  story TEXT NOT NULL,
  before_image_url TEXT,
  after_image_url TEXT,
  additional_images TEXT[],
  is_featured BOOLEAN DEFAULT FALSE,
  is_published BOOLEAN DEFAULT FALSE,
  published_date TIMESTAMP WITH TIME ZONE,
  likes_count INTEGER DEFAULT 0
);

-- Contact form submissions
CREATE TABLE IF NOT EXISTS contact_submissions (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  inquiry_type TEXT CHECK (inquiry_type IN ('general', 'adoption', 'volunteer', 'donation', 'partnership', 'complaint')),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved', 'closed')),
  assigned_to UUID REFERENCES profiles(id),
  response TEXT,
  responded_at TIMESTAMP WITH TIME ZONE
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Existing indexes
CREATE INDEX IF NOT EXISTS idx_pets_species ON pets(species);
CREATE INDEX IF NOT EXISTS idx_pets_status ON pets(status);
CREATE INDEX IF NOT EXISTS idx_pets_shelter_id ON pets(shelter_id);
CREATE INDEX IF NOT EXISTS idx_adoptions_user_id ON adoptions(user_id);
CREATE INDEX IF NOT EXISTS idx_adoptions_pet_id ON adoptions(pet_id);
CREATE INDEX IF NOT EXISTS idx_adoptions_status ON adoptions(status);
CREATE INDEX IF NOT EXISTS idx_shelter_applications_user_id ON shelter_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_shelter_applications_status ON shelter_applications(status);
CREATE INDEX IF NOT EXISTS idx_pet_images_pet_id ON pet_images(pet_id);

-- Additional indexes for new tables
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_pet_id ON favorites(pet_id);
CREATE INDEX IF NOT EXISTS idx_pet_views_pet_id ON pet_views(pet_id);
CREATE INDEX IF NOT EXISTS idx_pet_views_created_at ON pet_views(created_at);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_recipient_id ON messages(recipient_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_events_start_date ON events(start_date);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_donations_donor_id ON donations(donor_id);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations(created_at);
CREATE INDEX IF NOT EXISTS idx_volunteer_hours_volunteer_id ON volunteer_hours(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_volunteer_hours_date ON volunteer_hours(date);
CREATE INDEX IF NOT EXISTS idx_medical_records_pet_id ON medical_records(pet_id);
CREATE INDEX IF NOT EXISTS idx_medical_records_date ON medical_records(date);
CREATE INDEX IF NOT EXISTS idx_behavior_assessments_pet_id ON behavior_assessments(pet_id);
CREATE INDEX IF NOT EXISTS idx_success_stories_pet_id ON success_stories(pet_id);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_status ON contact_submissions(status);

-- Full-text search indexes
CREATE INDEX IF NOT EXISTS idx_pets_search ON pets USING gin(to_tsvector('english', name || ' ' || COALESCE(breed, '') || ' ' || COALESCE(description, '')));
CREATE INDEX IF NOT EXISTS idx_success_stories_search ON success_stories USING gin(to_tsvector('english', title || ' ' || story));

-- =====================================================
-- ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE adoptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE shelter_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE pet_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE pet_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE volunteer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE volunteer_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE foster_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE behavior_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE success_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Policies for profiles (existing)
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Policies for pets (existing + enhanced)
DROP POLICY IF EXISTS "Pets are viewable by everyone" ON pets;
CREATE POLICY "Pets are viewable by everyone" ON pets FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Authenticated users can insert pets" ON pets;
CREATE POLICY "Shelters can insert pets" ON pets FOR INSERT WITH CHECK (
  auth.role() = 'authenticated' AND 
  (auth.uid() = shelter_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'shelter')))
);

DROP POLICY IF EXISTS "Shelters can update their own pets" ON pets;
CREATE POLICY "Shelters can update their own pets" ON pets FOR UPDATE USING (
  auth.uid() = shelter_id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "Shelters can delete their own pets" ON pets;
CREATE POLICY "Shelters can delete their own pets" ON pets FOR DELETE USING (
  auth.uid() = shelter_id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Policies for favorites
CREATE POLICY "Users can view their own favorites" ON favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own favorites" ON favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own favorites" ON favorites FOR DELETE USING (auth.uid() = user_id);

-- Policies for messages
CREATE POLICY "Users can view their own messages" ON messages FOR SELECT USING (
  auth.uid() = sender_id OR auth.uid() = recipient_id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update their own messages" ON messages FOR UPDATE USING (auth.uid() = sender_id);

-- Policies for events
CREATE POLICY "Events are viewable by everyone" ON events FOR SELECT USING (status = 'active');
CREATE POLICY "Admins and shelters can manage events" ON events FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'shelter'))
);

-- Policies for donations
CREATE POLICY "Users can view their own donations" ON donations FOR SELECT USING (
  auth.uid() = donor_id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'shelter'))
);
CREATE POLICY "Users can insert donations" ON donations FOR INSERT WITH CHECK (
  auth.uid() = donor_id OR donor_id IS NULL
);

-- Policies for success stories
CREATE POLICY "Published stories are viewable by everyone" ON success_stories FOR SELECT USING (is_published = TRUE);
CREATE POLICY "Adopters can manage their stories" ON success_stories FOR ALL USING (
  auth.uid() = adopter_id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'shelter'))
);

-- =====================================================
-- TRIGGERS FOR UPDATED_AT
-- =====================================================

-- Function to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables with updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_pets_updated_at BEFORE UPDATE ON pets
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_adoptions_updated_at BEFORE UPDATE ON adoptions
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_shelter_applications_updated_at BEFORE UPDATE ON shelter_applications
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_pet_images_updated_at BEFORE UPDATE ON pet_images
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON messages
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_volunteer_applications_updated_at BEFORE UPDATE ON volunteer_applications
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_foster_applications_updated_at BEFORE UPDATE ON foster_applications
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_medical_records_updated_at BEFORE UPDATE ON medical_records
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_behavior_assessments_updated_at BEFORE UPDATE ON behavior_assessments
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_success_stories_updated_at BEFORE UPDATE ON success_stories
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- =====================================================
-- SAMPLE DATA INSERTION
-- =====================================================

-- Insert sample pets data
INSERT INTO pets (
  name, species, breed, age_years, age_months, gender, size, weight, color, 
  description, personality_traits, vaccination_status, spayed_neutered, 
  house_trained, energy_level, good_with_kids, good_with_dogs, good_with_cats, 
  adoption_fee, status, image_urls, location, story
) VALUES 
(
  'Bella', 'dog', 'Golden Retriever Mix', 2, 6, 'female', 'medium', 25.5, 'Golden',
  'Bella is a sweet and gentle dog who loves to play fetch and cuddle.',
  ARRAY['friendly', 'playful', 'gentle', 'loyal'],
  'Up to date', TRUE, TRUE, 'medium', TRUE, TRUE, TRUE,
  15000.00, 'available', 
  ARRAY['https://example.com/bella1.jpg', 'https://example.com/bella2.jpg'],
  'Colombo, Sri Lanka',
  'Bella was found as a stray puppy and has blossomed into a wonderful companion.'
),
(
  'Max', 'dog', 'German Shepherd', 4, 0, 'male', 'large', 35.0, 'Black and Tan',
  'Max is a loyal and intelligent dog who would make an excellent guard dog.',
  ARRAY['intelligent', 'loyal', 'protective', 'trainable'],
  'Up to date', TRUE, TRUE, 'high', FALSE, TRUE, FALSE,
  20000.00, 'available',
  ARRAY['https://example.com/max1.jpg'],
  'Kandy, Sri Lanka',
  'Max was surrendered by his previous owner due to housing restrictions.'
),
(
  'Luna', 'cat', 'Persian', 3, 0, 'female', 'medium', 4.2, 'White',
  'Luna is a calm and affectionate cat who loves to be pampered.',
  ARRAY['calm', 'affectionate', 'quiet', 'independent'],
  'Up to date', TRUE, TRUE, 'low', TRUE, FALSE, TRUE,
  12000.00, 'available',
  ARRAY['https://example.com/luna1.jpg', 'https://example.com/luna2.jpg'],
  'Galle, Sri Lanka',
  'Luna was rescued from a hoarding situation and is now ready for a loving home.'
);

-- Insert sample success stories
INSERT INTO success_stories (
  pet_id, adopter_id, title, story, before_image_url, after_image_url, 
  is_featured, is_published, published_date
) VALUES 
(
  1, uuid_generate_v4(), 'Bella Found Her Forever Home!',
  'After months in the shelter, Bella has found the perfect family. She now enjoys daily walks in the park and has become the best friend of two young children.',
  'https://example.com/bella_before.jpg',
  'https://example.com/bella_after.jpg',
  TRUE, TRUE, NOW()
);

-- =====================================================
-- FUNCTIONS AND PROCEDURES
-- =====================================================

-- Function to calculate pet compatibility score
CREATE OR REPLACE FUNCTION calculate_compatibility_score(
  pet_id_param INTEGER,
  user_preferences JSONB
) RETURNS INTEGER AS $$
DECLARE
  score INTEGER := 0;
  pet_record pets%ROWTYPE;
BEGIN
  SELECT * INTO pet_record FROM pets WHERE id = pet_id_param;
  
  IF NOT FOUND THEN
    RETURN 0;
  END IF;
  
  -- Size preference matching
  IF user_preferences->>'size_preference' = pet_record.size::TEXT THEN
    score := score + 20;
  END IF;
  
  -- Energy level matching
  IF user_preferences->>'energy_preference' = pet_record.energy_level THEN
    score := score + 15;
  END IF;
  
  -- Good with kids
  IF (user_preferences->>'has_children')::BOOLEAN = TRUE AND pet_record.good_with_kids = TRUE THEN
    score := score + 25;
  ELSIF (user_preferences->>'has_children')::BOOLEAN = FALSE THEN
    score := score + 10;
  END IF;
  
  -- Good with other pets
  IF (user_preferences->>'has_other_pets')::BOOLEAN = TRUE AND 
     (pet_record.good_with_dogs = TRUE OR pet_record.good_with_cats = TRUE) THEN
    score := score + 20;
  ELSIF (user_preferences->>'has_other_pets')::BOOLEAN = FALSE THEN
    score := score + 10;
  END IF;
  
  -- Housing type
  IF user_preferences->>'housing_type' = 'apartment' AND pet_record.apartment_friendly = TRUE THEN
    score := score + 15;
  ELSIF user_preferences->>'housing_type' IN ('house', 'condo') THEN
    score := score + 10;
  END IF;
  
  RETURN score;
END;
$$