import React, { useEffect, useState } from 'react'

export default function Product({ id, addToCart }){
  const [p, setP] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    setLoading(true)
    fetch(`http://localhost:4000/api/products/${id}`)
      .then(r=>{
        if (!r.ok) throw new Error('Not found')
        return r.json()
      })
      .then(data=>{ setP(data); setLoading(false) })
      .catch(()=>{ setP(null); setLoading(false) })
  },[id])

  if (loading) return <div className="container"><p>Loading…</p></div>
  if (!p) return <div className="container"><h3>Product not found</h3></div>

  return (
    <div className="container product-page">
      <div className="product-row">
        <img src={p.image} alt={p.name} />
        <div className="p-details">
          <h2>{p.name}</h2>
          <p className="p-price">${p.price.toFixed(2)}</p>
          <p>{p.description}</p>
          <p>Rating: {p.rating} ⭐</p>
          <button className="btn" onClick={()=>addToCart(p)}>Add to Cart</button>
        </div>
      </div>
    </div>
  )
}
