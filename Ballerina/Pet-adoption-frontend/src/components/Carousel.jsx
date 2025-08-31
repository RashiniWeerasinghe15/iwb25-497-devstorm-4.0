import React, {useState, useEffect, useRef} from 'react'

export default function Carousel({images = [], interval = 5000}){
  const [index,setIndex] = useState(0)
  const timer = useRef(null)

  useEffect(()=>{
    if(images.length <= 1) return
    timer.current = setInterval(()=>{
      setIndex(i=> (i+1) % images.length)
    }, interval)
    return ()=>clearInterval(timer.current)
  },[images, interval])

  if(images.length === 0) return null

  return (
    <div className="hero">
      {images.map((img,i)=> (
        <div key={i} className="slide" style={{display: i===index ? 'flex' : 'none', backgroundImage:`url(${img})`}}>
          <div className="hero-overlay" />
          <div className="hero-content">
            <h1>Welcome to KindPaws</h1>
            <p>Find your best friend — adopt, don’t shop. We match loving homes with pets in need.</p>
            <a className="cta" href="#adopt">Start Adoption</a>
          </div>
        </div>
      ))}

      <div style={{position:'absolute',right:12,bottom:12,display:'flex',gap:8}}>
        <button className="btn secondary" onClick={()=>setIndex(i=> (i-1+images.length)%images.length)}>Prev</button>
        <button className="btn" onClick={()=>setIndex(i=> (i+1)%images.length)}>Next</button>
      </div>
    </div>
  )
}