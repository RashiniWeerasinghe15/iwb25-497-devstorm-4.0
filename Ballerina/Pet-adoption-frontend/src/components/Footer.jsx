import React from 'react'

export default function Footer(){
  return (
    <footer className="footer">
      <div className="container">
        <div className="row">
          <div>
            <div style={{fontWeight:700}}>KindPaws</div>
            <div className="small">Rescuing & Matching Pets to Loving Homes</div>
          </div>

          <div>
            <div style={{fontWeight:700}}>Contact</div>
            <div className="small">hello@kindpaws.org</div>
            <div className="small">+94 71 000 0000</div>
          </div>
        </div>

        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div className="small">© {new Date().getFullYear()} KindPaws • All rights reserved</div>
          <div className="small">Made with ❤️ for pets</div>
        </div>
      </div>
    </footer>
  )
}
