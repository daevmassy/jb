import React, { useEffect, useState } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Track from './pages/Track'
import Account from './pages/Account'
import Help from './pages/Help'

export default function App() {
  const [route, setRoute] = useState(window.location.hash || '#/')
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'))

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash || '#/')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart])

  const addToCart = (product) => {
    setCart((c) => {
      const found = c.find((it) => it.id === product.id)
      if (found) return c.map((it) => it.id === product.id ? { ...it, qty: it.qty + 1 } : it)
      return [...c, { ...product, qty: 1 }]
    })
  }

  const removeFromCart = (id) => setCart((c) => c.filter((i) => i.id !== id))

  const routeContent = () => {
    if (route.startsWith('#/shop/')) return <Product addToCart={addToCart} id={route.replace('#/shop/','')} />
    if (route === '#/shop') return <Shop addToCart={addToCart} />
    if (route === '#/cart') return <Cart cart={cart} remove={removeFromCart} setCart={setCart} />
    if (route === '#/track') return <Track />
    if (route === '#/account') return <Account />
    if (route === '#/help') return <Help />
    return <Home addToCart={addToCart} />
  }

  return (
    <div className="app-root">
      <Header cartCount={cart.reduce((s,i)=>s+i.qty,0)} />
      <main className="container">{routeContent()}</main>
      <Footer />
    </div>
  )
}
