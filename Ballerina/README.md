# 🐾 KindPaws Pet Adoption System

A comprehensive pet adoption platform built with React frontend, Ballerina backend, and Supabase database. This system connects loving families with pets in need of homes through an intuitive and feature-rich application.

## 🌟 Features

### For Pet Adopters
- **Smart Pet Matching**: Advanced algorithm matches pets based on lifestyle and preferences
- **Comprehensive Application Process**: Detailed adoption forms with compatibility scoring
- **Favorites System**: Save and track favorite pets
- **Application Tracking**: Monitor adoption application status in real-time
- **User Profiles**: Manage personal information and preferences
- **Success Stories**: View heartwarming adoption success stories

### For Shelters & Administrators
- **Pet Management**: Add, update, and manage pet profiles
- **Application Review**: Review and process adoption applications
- **Communication System**: Built-in messaging between adopters and shelters
- **Analytics Dashboard**: Track adoption statistics and trends
- **Volunteer Management**: Coordinate volunteer activities and hours

### System Features
- **Authentication & Authorization**: Secure user registration and login
- **Role-based Access Control**: Different permissions for users, shelters, and admins
- **Real-time Updates**: Live status updates for applications and pet availability
- **Mobile Responsive**: Optimized for all device sizes
- **Search & Filtering**: Advanced search capabilities with multiple filters
- **Image Management**: Support for multiple pet photos

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │ Ballerina API   │    │   Supabase DB   │
│                 │◄──►│                 │◄──►│                 │
│  - User Interface│    │ - REST API      │    │ - PostgreSQL    │
│  - State Mgmt   │    │ - Authentication│    │ - Row Level Sec │
│  - API Calls    │    │ - Business Logic│    │ - Real-time     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Ballerina Swan Lake 2201.8.0+
- Supabase account

### 1. Clone the Repository
```bash
git clone <repository-url>
cd pet-adoption-system
```

### 2. Set up Supabase
Follow the detailed guide in [`supabase_setup.md`](./supabase_setup.md)

### 3. Configure Backend
```bash
cd backend
# Update main.bal with your Supabase credentials
# PROJECT_URL and ANON_KEY
```

### 4. Start Backend
```bash
cd backend
bal run
```
Backend will start on `http://localhost:8080`

### 5. Configure Frontend
```bash
cd Pet-adoption-frontend/Pet-adoption-frontend
npm install
```

### 6. Start Frontend
```bash
npm run dev
```
Frontend will start on `http://localhost:5173`

## 📁 Project Structure

```
pet-adoption-system/
├── backend/                          # Ballerina backend
│   ├── main.bal                     # Main API service
│   ├── Ballerina.toml              # Project configuration
│   ├── Dependencies.toml           # Dependencies
│   └── comprehensive_supabase_schema.sql # Database schema
├── Pet-adoption-frontend/Pet-adoption-frontend/ # React frontend
│   ├── src/
│   │   ├── components/             # Reusable components
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Carousel.jsx
│   │   │   ├── PetCard.jsx
│   │   │   └── PetModal.jsx
│   │   ├── pages/                  # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Adoption.jsx
│   │   │   ├── SuggestedPets.jsx
│   │   │   ├── Favorites.jsx
│   │   │   ├── MyAdoptions.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── About.jsx
│   │   │   └── Contact.jsx
│   │   ├── context/               # React contexts
│   │   │   └── AuthContext.jsx
│   │   ├── services/              # API services
│   │   │   └── api.js
│   │   ├── images/                # Static images
│   │   ├── App.jsx                # Main app component
│   │   ├── App.css                # Global styles
│   │   └── index.css              # Base styles
│   ├── package.json
│   └── vite.config.js
├── supabase_setup.md              # Supabase setup guide
└── README.md                      # This file
```

## 🗄️ Database Schema

The system uses a comprehensive PostgreSQL schema with the following main tables:

- **profiles**: User profiles and information
- **pets**: Pet information and details
- **adoptions**: Adoption applications and status
- **favorites**: User favorite pets
- **messages**: Communication system
- **success_stories**: Adoption success stories
- **events**: Adoption events and activities
- **volunteer_applications**: Volunteer management
- **medical_records**: Pet medical history
- **behavior_assessments**: Pet behavior evaluations

See [`backend/comprehensive_supabase_schema.sql`](./backend/comprehensive_supabase_schema.sql) for complete schema.

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Pets
- `GET /api/pets` - Get all pets with filters
- `GET /api/pets/{id}` - Get specific pet
- `POST /api/pets` - Create new pet (shelter/admin)
- `PUT /api/pets/{id}` - Update pet (shelter/admin)
- `DELETE /api/pets/{id}` - Delete pet (shelter/admin)
- `GET /api/pets/search` - Advanced pet search
- `GET /api/pets/featured` - Get featured pets
- `GET /api/pets/urgent` - Get urgent pets

### Adoptions
- `GET /api/adoptions` - Get adoption applications
- `GET /api/adoptions/user/{userId}` - Get user's applications
- `POST /api/adoptions` - Submit adoption application
- `PUT /api/adoptions/{id}` - Update application status

### User Management
- `GET /api/profiles/{userId}` - Get user profile
- `PUT /api/profiles/{userId}` - Update user profile
- `POST /api/profiles` - Create user profile

### Favorites
- `GET /api/favorites/user/{userId}` - Get user favorites
- `POST /api/favorites` - Add to favorites
- `DELETE /api/favorites/user/{userId}/pet/{petId}` - Remove favorite

### Communication
- `GET /api/messages/user/{userId}` - Get user messages
- `POST /api/messages` - Send message
- `PUT /api/messages/{id}/read` - Mark message as read

### Success Stories
- `GET /api/success_stories` - Get success stories
- `POST /api/success_stories` - Create success story

### Contact
- `POST /api/contact` - Submit contact form

## 🎨 Frontend Features

### Components
- **Header**: Navigation with user authentication status
- **Footer**: Site information and links
- **Carousel**: Image slideshow for hero section
- **PetCard**: Reusable pet display component
- **PetModal**: Pet detail modal popup

### Pages
- **Home**: Landing page with featured pets and statistics
- **Login/Register**: User authentication
- **Adoption**: Comprehensive adoption application form
- **SuggestedPets**: AI-matched pets based on preferences
- **Favorites**: User's saved pets
- **MyAdoptions**: Track adoption applications
- **Profile**: User profile management
- **About**: Information about the organization
- **Contact**: Contact form and information

### State Management
- **AuthContext**: Global authentication state
- **Local State**: Component-specific state management
- **API Integration**: Centralized API service layer

## 🔐 Security Features

- **Row Level Security (RLS)**: Database-level access control
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Frontend and backend validation
- **CORS Protection**: Cross-origin request security
- **Role-based Access**: Different permissions for user types
- **Secure Headers**: Security headers for API responses

## 🧪 Testing

### Backend Testing
```bash
cd backend
# Test health endpoint
curl http://localhost:8080/api/health

# Test pets endpoint
curl http://localhost:8080/api/pets
```

### Frontend Testing
```bash
cd Pet-adoption-frontend/Pet-adoption-frontend
npm run test
```

## 🚀 Deployment

### Backend Deployment
1. Build the Ballerina project:
   ```bash
   cd backend
   bal build
   ```
2. Deploy the generated JAR file to your server
3. Configure environment variables for production

### Frontend Deployment
1. Build the React application:
   ```bash
   cd Pet-adoption-frontend/Pet-adoption-frontend
   npm run build
   ```
2. Deploy the `dist` folder to your web server
3. Configure environment variables for production

### Database Deployment
1. Set up production Supabase project
2. Run the schema migration
3. Configure production environment variables
4. Set up proper backup and monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Supabase Setup Guide](./supabase_setup.md)
2. Review the API documentation above
3. Check the browser console for frontend errors
4. Check the Ballerina logs for backend errors
5. Open an issue on GitHub

## 🙏 Acknowledgments

- **Ballerina**: For the powerful backend framework
- **React**: For the frontend framework
- **Supabase**: For the backend-as-a-service platform
- **Vite**: For the fast build tool
- **All contributors**: Who help make this project better

## 📊 System Statistics

- **Backend**: 15+ API endpoints
- **Frontend**: 10+ pages and components
- **Database**: 15+ tables with relationships
- **Features**: 25+ user-facing features
- **Security**: Row-level security and authentication
- **Responsive**: Mobile-first design approach

---

Made with ❤️ for pets and the people who love them.
