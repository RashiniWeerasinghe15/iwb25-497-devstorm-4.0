import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    setUserMenuOpen(false)
    navigate('/')
  }

  const closeMenus = () => {
    setOpen(false)
    setUserMenuOpen(false)
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <NavLink to="/" className="logo" style={{ textDecoration: 'none', color: 'inherit' }}>
          <span className="paw">🐾</span>
          <div>
            <div className='brand-name'>KindPaws</div>
            <div className="small">Pet Adoption</div>
          </div>
        </NavLink>

        <nav className="nav">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/adopt">Adopt</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          
          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  border: 'none',
                  color: 'white',
                  padding: '8px 12px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '1.3rem',
                  fontWeight: '600'
                }}
              >
                👤 {user?.full_name || user?.email || 'User'} ▼
              </button>
              
              {userMenuOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  background: 'white',
                  border: '1px solid #ddd',
                  borderRadius: '5px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  minWidth: '200px',
                  zIndex: 1000,
                  marginTop: '5px'
                }}>
                  <div style={{ padding: '10px 15px', borderBottom: '1px solid #eee' }}>
                    <div style={{ fontWeight: 'bold', color: '#333' }}>
                      {user?.full_name || 'User'}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#666' }}>
                      {user?.email}
                    </div>
                  </div>
                  
                  <NavLink
                    to="/profile"
                    onClick={closeMenus}
                    style={{
                      display: 'block',
                      padding: '10px 15px',
                      color: '#333',
                      textDecoration: 'none',
                      borderBottom: '1px solid #eee'
                    }}
                  >
                    My Profile
                  </NavLink>
                  
                  <NavLink
                    to="/my-adoptions"
                    onClick={closeMenus}
                    style={{
                      display: 'block',
                      padding: '10px 15px',
                      color: '#333',
                      textDecoration: 'none',
                      borderBottom: '1px solid #eee'
                    }}
                  >
                    My Applications
                  </NavLink>
                  
                  <NavLink
                    to="/favorites"
                    onClick={closeMenus}
                    style={{
                      display: 'block',
                      padding: '10px 15px',
                      color: '#333',
                      textDecoration: 'none',
                      borderBottom: '1px solid #eee'
                    }}
                  >
                    Favorites
                  </NavLink>
                  
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      padding: '10px 15px',
                      background: 'none',
                      border: 'none',
                      color: '#d32f2f',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontSize: '1rem'
                    }}
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>

        <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Open menu">☰</button>
      </div>

      {open && (
        <div style={{ padding: '10px 20px' }}>
          <NavLink to="/" onClick={closeMenus} style={{ display: 'block', padding: '5px 0', color: 'white', textDecoration: 'none' }}>Home</NavLink>
          <NavLink to="/adopt" onClick={closeMenus} style={{ display: 'block', padding: '5px 0', color: 'white', textDecoration: 'none' }}>Adopt</NavLink>
          <NavLink to="/about" onClick={closeMenus} style={{ display: 'block', padding: '5px 0', color: 'white', textDecoration: 'none' }}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenus} style={{ display: 'block', padding: '5px 0', color: 'white', textDecoration: 'none' }}>Contact</NavLink>
          
          {isAuthenticated ? (
            <>
              <NavLink to="/profile" onClick={closeMenus} style={{ display: 'block', padding: '5px 0', color: 'white', textDecoration: 'none' }}>My Profile</NavLink>
              <NavLink to="/my-adoptions" onClick={closeMenus} style={{ display: 'block', padding: '5px 0', color: 'white', textDecoration: 'none' }}>My Applications</NavLink>
              <NavLink to="/favorites" onClick={closeMenus} style={{ display: 'block', padding: '5px 0', color: 'white', textDecoration: 'none' }}>Favorites</NavLink>
              <button onClick={handleLogout} style={{ display: 'block', padding: '5px 0', background: 'none', border: 'none', color: 'white', textAlign: 'left', cursor: 'pointer' }}>Sign Out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeMenus} style={{ display: 'block', padding: '5px 0', color: 'white', textDecoration: 'none' }}>Login</NavLink>
              <NavLink to="/register" onClick={closeMenus} style={{ display: 'block', padding: '5px 0', color: 'white', textDecoration: 'none' }}>Register</NavLink>
            </>
          )}
        </div>
      )}
    </header>
  )
}