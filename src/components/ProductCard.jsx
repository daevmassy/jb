import React from 'react'

export default function ProductCard({ p, onAdd }){
  return (
    <div className="product-card">
      <a href={`#/shop/${p.id}`} className="img-wrap"><img src={p.image} alt={p.name} /></a>
      <div className="p-body">
        <a href={`#/shop/${p.id}`} className="p-title">{p.name}</a>
        <div className="p-meta">{p.category} • ${p.price.toFixed(2)}</div>
        <div className="p-actions">
          <button className="btn" onClick={()=>onAdd(p)}>Add to Cart</button>
        </div>
      </div>
    </div>
  )
}
