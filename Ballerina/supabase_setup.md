# Supabase Setup Guide for Pet Adoption System

## Prerequisites
- Supabase account (https://supabase.com)
- Node.js and npm installed
- Ballerina Swan Lake installed

## Step 1: Create Supabase Project

1. Go to https://supabase.com and sign in
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - Name: `pet-adoption-system`
   - Database Password: (choose a strong password)
   - Region: Choose closest to your location
5. Click "Create new project"
6. Wait for the project to be created (2-3 minutes)

## Step 2: Get Project Credentials

1. Go to Project Settings > API
2. Copy the following values:
   - Project URL: `https://your-project-ref.supabase.co`
   - Project API Key (anon public): `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

## Step 3: Set up Database Schema

1. Go to SQL Editor in your Supabase dashboard
2. Create a new query
3. Copy and paste the contents of `backend/comprehensive_supabase_schema.sql`
4. Run the query to create all tables, policies, and functions

## Step 4: Configure Backend

1. Open `backend/main.bal`
2. Update the following constants with your Supabase credentials:

```ballerina
final string PROJECT_URL = "https://your-project-ref.supabase.co";
final string ANON_KEY = "your-anon-key-here";
```

## Step 5: Configure Frontend

1. Open `Pet-adoption-frontend/Pet-adoption-frontend/src/services/api.js`
2. Update the API_BASE_URL if needed:

```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

## Step 6: Enable Authentication

1. In Supabase Dashboard, go to Authentication > Settings
2. Configure the following:
   - Site URL: `http://localhost:5173` (for development)
   - Redirect URLs: `http://localhost:5173/**`
3. Enable Email authentication
4. Optionally configure other providers (Google, GitHub, etc.)

## Step 7: Set up Row Level Security (RLS)

The schema already includes RLS policies, but verify they're enabled:

1. Go to Authentication > Policies
2. Ensure all tables have appropriate policies enabled
3. Test with different user roles

## Step 8: Configure Storage (Optional)

If you want to store pet images in Supabase Storage:

1. Go to Storage in Supabase Dashboard
2. Create a new bucket called `pet-images`
3. Set up policies for public read access
4. Update the frontend to upload images to this bucket

## Step 9: Environment Variables

Create environment files for different environments:

### Backend (.env)
```
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
PORT=8080
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:8080/api
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 10: Test Database Connection

1. Start the Ballerina backend:
   ```bash
   cd backend
   bal run
   ```

2. Test the health endpoint:
   ```bash
   curl http://localhost:8080/api/health
   ```

3. You should receive a response like:
   ```json
   {
     "status": "ok",
     "timestamp": "2024-01-01T00:00:00Z",
     "service": "Pet Adoption System API",
     "version": "2.0.0"
   }
   ```

## Step 11: Seed Sample Data (Optional)

You can add sample data using the SQL Editor:

```sql
-- Insert sample pets
INSERT INTO pets (name, species, breed, age_years, gender, size, description, adoption_fee, status, image_urls) VALUES
('Bella', 'dog', 'Golden Retriever Mix', 2, 'female', 'medium', 'Friendly and loves kids', 15000.00, 'available', ARRAY['https://example.com/bella.jpg']),
('Max', 'dog', 'German Shepherd', 4, 'male', 'large', 'Loyal and protective', 20000.00, 'available', ARRAY['https://example.com/max.jpg']),
('Luna', 'cat', 'Persian', 3, 'female', 'medium', 'Calm and affectionate', 12000.00, 'available', ARRAY['https://example.com/luna.jpg']);

-- Insert sample success stories
INSERT INTO success_stories (pet_id, adopter_id, title, story, is_published, published_date) VALUES
(1, uuid_generate_v4(), 'Bella Found Her Forever Home!', 'After months in the shelter, Bella has found the perfect family.', true, NOW());
```

## Troubleshooting

### Common Issues:

1. **CORS Errors**: Make sure the backend CORS configuration includes your frontend URL
2. **Authentication Errors**: Verify your Supabase keys are correct and not expired
3. **Database Connection Issues**: Check your PROJECT_URL and ensure it includes `https://`
4. **RLS Policy Errors**: Make sure policies are properly configured for your use case

### Debug Steps:

1. Check browser console for errors
2. Check Ballerina backend logs
3. Use Supabase Dashboard > Logs to see database queries
4. Test API endpoints with curl or Postman

## Production Deployment

For production deployment:

1. Update CORS origins in backend to include your production domain
2. Use environment variables instead of hardcoded values
3. Enable additional security measures in Supabase
4. Set up proper SSL certificates
5. Configure proper backup and monitoring

## Security Considerations

1. Never expose service role keys in frontend code
2. Use RLS policies to protect sensitive data
3. Implement proper input validation
4. Use HTTPS in production
5. Regularly update dependencies
6. Monitor for suspicious activities

## Support

If you encounter issues:
1. Check Supabase documentation: https://supabase.com/docs
2. Check Ballerina documentation: https://ballerina.io/learn/
3. Review the logs in both frontend and backend
4. Test individual API endpoints to isolate issues