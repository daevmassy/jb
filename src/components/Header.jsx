import React from 'react'

export default function Header({ cartCount }){
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const handleLogout = () => { localStorage.removeItem('token'); window.location.reload() }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <h1 className="brand"><a href="#/">Curated</a></h1>
        <nav>
          <a href="#/shop">Shop</a>
          <a href="#/track">Track Order</a>
          <a href="#/help">Help</a>
          <a href="#/cart" className="cart">Cart ({cartCount})</a>
          {!token && <a href="#/account">Login</a>}
          {token && <a href="#/account">Account</a>}
          {token && <button className="btn small" onClick={handleLogout}>Logout</button>}
        </nav>
      </div>
    </header>
  )
}
