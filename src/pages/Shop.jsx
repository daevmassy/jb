import React, { useMemo, useState, useEffect } from 'react'
import ProductCard from '../components/ProductCard'
import SearchBar from '../components/SearchBar'
import Filters from '../components/Filters'

export default function Shop({ addToCart }){
  const [q,setQ] = useState('')
  const [category,setCategory] = useState('')
  const [list,setList] = useState([])
  const [loading,setLoading] = useState(true)

  useEffect(()=>{
    setLoading(true)
    fetch('http://localhost:4000/api/products')
      .then(r=>r.json())
      .then(data=>{ setList(data || []); setLoading(false) })
      .catch(()=>{ setList([]); setLoading(false) })
  },[])

  const filtered = useMemo(()=> list.filter(p => {
    if (category && p.category !== category) return false
    if (q && !p.name.toLowerCase().includes(q.toLowerCase())) return false
    return true
  }),[list,q,category])

  return (
    <div>
      <div className="container shop-controls">
        <SearchBar value={q} onChange={setQ} />
        <Filters category={category} setCategory={setCategory} />
      </div>
      <div className="container grid">
        {loading && <p>Loading products…</p>}
        {!loading && filtered.map(p => <ProductCard key={p.id} p={p} onAdd={addToCart} />)}
      </div>
    </div>
  )
}
