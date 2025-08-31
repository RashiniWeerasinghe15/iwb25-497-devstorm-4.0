import React from 'react'

export default function PetCard({before, after, name}){
  return (
    <div className="pet-card">
      <div className="before-after">
        <img src={before} alt={name + ' before'} />
        <img src={after} alt={name + ' after'} />
      </div>
      <div className="caption">{name} — before & after</div>
    </div>
  )
}