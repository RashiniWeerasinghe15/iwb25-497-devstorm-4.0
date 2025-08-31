import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Adoption from './pages/Adoption'
import About from './pages/About'
import Contact from './pages/Contact'
import SuggestedPets from './pages/SuggestedPets'
import Favorites from './pages/Favorites'
import MyAdoptions from './pages/MyAdoptions'
import Profile from './pages/Profile'

export default function App() {
  return (
    <AuthProvider>
      <div className="app-root">
        <Header />
        <main className="site-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/adopt" element={<Adoption />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/suggested-pets" element={<SuggestedPets />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/my-adoptions" element={<MyAdoptions />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  )
}

