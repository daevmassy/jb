import React from 'react'

export default function Footer(){
  return (
    <footer className="site-footer">
      <div className="container">
        <p>© {new Date().getFullYear()} Curated — Groceries, Fashion, Home goods</p>
      </div>
    </footer>
  )
}
