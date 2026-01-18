import React from 'react'

export default function Filters({ category, setCategory }){
  return (
    <div className="filters">
      <label>Category:</label>
      <select value={category} onChange={(e)=>setCategory(e.target.value)}>
        <option value="">All</option>
        <option value="Groceries">Groceries</option>
        <option value="Fashion">Fashion</option>
        <option value="Home">Home</option>
        <option value="Import">Import</option>
      </select>
    </div>
  )
}
