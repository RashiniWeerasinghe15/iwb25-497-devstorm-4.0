import React from 'react'
import dg8 from "../images/dg8.jpg"; 

export default function About(){
  return (
    <div 
      className="about-container" 
      style={{
        backgroundImage: `url(${dg8})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div 
        style={{
          background: 'rgba(255, 255, 255, 0.5)',
          borderRadius: '15px',
          padding: '30px',
          maxWidth: '700px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
      >
        <h2 style={{textAlign:'center'}}>About KindPaws</h2>
        <p style={{fontSize:'16px', lineHeight:'1.6'}}>
          At <strong>KindPaws</strong>, we believe every pet deserves a safe and loving home. 
          Our adoption service connects kind-hearted families with pets in need, 
          making the process simple, transparent, and compassionate. 
          From playful puppies to gentle senior pets, we help shelters showcase their 
          furry friends and ensure adopters find the perfect match. 
          Together, we are building a community where every paw finds a place to call home. ❤️
        </p>
      </div>
    </div>
  )
}
