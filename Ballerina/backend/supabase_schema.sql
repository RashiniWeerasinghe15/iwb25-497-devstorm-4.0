-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  updated_at TIMESTAMP WITH TIME ZONE,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  website TEXT,
  bio TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'shelter')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pets table
CREATE TABLE pets (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  name TEXT NOT NULL,
  species TEXT NOT NULL CHECK (species IN ('dog', 'cat', 'bird', 'rabbit', 'other')),
  breed TEXT,
  age INTEGER,
  gender TEXT CHECK (gender IN ('male', 'female', 'unknown')),
  size TEXT CHECK (size IN ('small', 'medium', 'large', 'extra_large')),
  weight DECIMAL(5,2),
  color TEXT,
  description TEXT,
  medical_history TEXT,
  vaccination_status TEXT,
  spayed_neutered BOOLEAN DEFAULT FALSE,
  house_trained BOOLEAN DEFAULT FALSE,
  special_needs TEXT,
  energy_level TEXT CHECK (energy_level IN ('low', 'medium', 'high')),
  good_with_kids BOOLEAN,
  good_with_pets BOOLEAN,
  adoption_fee DECIMAL(10,2) DEFAULT 0.00,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'pending', 'adopted', 'unavailable')),
  image_urls TEXT[], -- Array of image URLs
  shelter_id UUID REFERENCES profiles(id),
  location TEXT
);

-- Create adoptions table
CREATE TABLE adoptions (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  pet_id INTEGER REFERENCES pets(id) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  application_data JSONB, -- Store the adoption form data
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES profiles(id),
  rejection_reason TEXT,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Create shelter_applications table for shelters to register
CREATE TABLE shelter_applications (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  shelter_name TEXT NOT NULL,
  shelter_address TEXT,
  shelter_phone TEXT,
  shelter_email TEXT,
  shelter_website TEXT,
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES profiles(id)
);

-- Create pet_images table for storing multiple images per pet
CREATE TABLE pet_images (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  pet_id INTEGER REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  caption TEXT
);

-- Set up Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE adoptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE shelter_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE pet_images ENABLE ROW LEVEL SECURITY;

-- Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone" ON profiles
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Policies for pets
CREATE POLICY "Pets are viewable by everyone" ON pets
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can insert pets" ON pets
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Shelters can update their own pets" ON pets
  FOR UPDATE USING (auth.uid() = shelter_id);

CREATE POLICY "Shelters can delete their own pets" ON pets
  FOR DELETE USING (auth.uid() = shelter_id);

-- Policies for adoptions
CREATE POLICY "Users can view their own adoptions" ON adoptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own adoptions" ON adoptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all adoptions" ON adoptions
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Admins can update adoptions" ON adoptions
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Policies for shelter_applications
CREATE POLICY "Users can view their own applications" ON shelter_applications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own applications" ON shelter_applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all applications" ON shelter_applications
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Admins can update applications" ON shelter_applications
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Policies for pet_images
CREATE POLICY "Pet images are viewable by everyone" ON pet_images
  FOR SELECT USING (TRUE);

CREATE POLICY "Shelters can insert images for their pets" ON pet_images
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM pets WHERE id = pet_id AND shelter_id = auth.uid()
  ));

CREATE POLICY "Shelters can update images for their pets" ON pet_images
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM pets WHERE id = pet_id AND shelter_id = auth.uid()
  ));

CREATE POLICY "Shelters can delete images for their pets" ON pet_images
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM pets WHERE id = pet_id AND shelter_id = auth.uid()
  ));

-- Create indexes
CREATE INDEX idx_pets_species ON pets(species);
CREATE INDEX idx_pets_status ON pets(status);
CREATE INDEX idx_pets_shelter_id ON pets(shelter_id);
CREATE INDEX idx_adoptions_user_id ON adoptions(user_id);
CREATE INDEX idx_adoptions_pet_id ON adoptions(pet_id);
CREATE INDEX idx_adoptions_status ON adoptions(status);
CREATE INDEX idx_shelter_applications_user_id ON shelter_applications(user_id);
CREATE INDEX idx_shelter_applications_status ON shelter_applications(status);
CREATE INDEX idx_pet_images_pet_id ON pet_images(pet_id);

-- Set up triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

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