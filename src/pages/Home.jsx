import React from 'react'
import products from '../data/products'
import ProductCard from '../components/ProductCard'

export default function Home({ addToCart }){
  const top = products.slice(0,4)
  return (
    <div>
      <section className="hero">
        <div className="container">
          <h2>Fresh. Trendy. Efficient.</h2>
          <p>Groceries, Fashion, Home goods — hyperlocal delivery & import handling.</p>
          <a className="btn btn-cta" href="#/shop">Shop Now</a>
        </div>
      </section>

      <section className="container grid">
        {top.map(p => <ProductCard key={p.id} p={p} onAdd={addToCart} />)}
      </section>
    </div>
  )
}
