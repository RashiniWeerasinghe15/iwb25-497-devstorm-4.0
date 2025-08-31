import React from 'react';

export default function PetModal({ pet, onClose }) {
  if (!pet) return null;

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={e => e.stopPropagation()}>
        <h2>{pet.name}</h2>
        <div style={imagesStyle}>
          <img src={pet.before} alt={`${pet.name} before`} />
          <img src={pet.after} alt={`${pet.name} after`} />
        </div>
        <button style={buttonStyle} onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

const overlayStyle = {
  position: 'fixed', inset: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
  display: 'flex', justifyContent: 'center', alignItems: 'center',
  zIndex: 1000,
};

const modalStyle = {
  backgroundColor: 'white',
  padding: 20,
  borderRadius: 12,
  maxWidth: 600,
  width: '90%',
  textAlign: 'center',
};

const imagesStyle = {
  display: 'flex',
  justifyContent: 'center',
  gap: 10,
  marginTop: 12,
};

const buttonStyle = {
  marginTop: 20,
  padding: '10px 20px',
  backgroundColor: '#2a9d8f',
  border: 'none',
  borderRadius: 8,
  color: 'white',
  cursor: 'pointer',
};
