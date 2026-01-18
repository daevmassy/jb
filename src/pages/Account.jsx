import React, { useEffect, useState } from 'react'

export default function Account(){
  const [mode, setMode] = useState('me') // me | login | register
  const [form, setForm] = useState({ email: '', password: '', name: '' })
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [topupAmount, setTopupAmount] = useState(0)
  const [products, setProducts] = useState([])
  const [newProduct, setNewProduct] = useState({ id:'', name:'', category:'Groceries', price:0, image:'', description:'', rating:4.0, stock:10 })

  useEffect(()=>{ const t = localStorage.getItem('token'); if (t) fetchMe(t) },[])

  function fetchMe(token){
    setLoading(true)
    fetch('http://localhost:4000/api/auth/me', { headers: { Authorization: 'Bearer ' + token } })
      .then(r=>r.json())
      .then(data=>{ setUser(data); setLoading(false) })
      .catch(()=>{ localStorage.removeItem('token'); setUser(null); setLoading(false) })
  }

  function handleLogin(){
    setLoading(true)
    fetch('http://localhost:4000/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email: form.email, password: form.password }) })
      .then(r=>r.json())
      .then(data=>{ if (data.token) { localStorage.setItem('token', data.token); fetchMe(data.token); setMode('me') } else alert(data.error || 'Login failed') })
      .finally(()=>setLoading(false))
  }

  function handleRegister(){
    setLoading(true)
    fetch('http://localhost:4000/api/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name: form.name, email: form.email, password: form.password }) })
      .then(r=>r.json())
      .then(data=>{ if (data.token) { localStorage.setItem('token', data.token); fetchMe(data.token); setMode('me') } else alert(data.error || 'Register failed') })
      .finally(()=>setLoading(false))
  }

  function handleTopupViaVisa(){
    const token = localStorage.getItem('token')
    if (!token) return alert('Login first')
    const card = { cardNumber: '4242424242424242', expiry: '12/30', cvv: '123' }
    fetch('http://localhost:4000/api/payments/visa/pay', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ ...card, amount: Number(topupAmount) }) })
      .then(r=>r.json())
      .then(data=>{
        if (data && data.success) {
          // top up inbucks
          fetch('http://localhost:4000/api/payments/inbucks/topup', { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, body: JSON.stringify({ amount: Number(topupAmount) }) })
            .then(r=>r.json()).then(d=>{ if (d && d.success) fetchMe(token); else alert('Topup failed') })
        } else alert(data.error || 'Payment failed')
      })
  }

  function loadProducts(){
    fetch('http://localhost:4000/api/products').then(r=>r.json()).then(setProducts)
  }

  function handleCreateProduct(){
    const token = localStorage.getItem('token')
    fetch('http://localhost:4000/api/products', { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, body: JSON.stringify(newProduct) })
      .then(r=>r.json()).then(d=>{ if (d && d.success) { loadProducts(); alert('Product created') } else alert(d.error || 'Failed') })
  }

  function handleUpdateStock(id, stock){
    const token = localStorage.getItem('token')
    fetch('http://localhost:4000/api/products/'+id, { method:'PUT', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, body: JSON.stringify({ stock }) })
      .then(r=>r.json()).then(d=>{ if (d && d.success) { loadProducts(); alert('Updated') } else alert(d.error || 'Failed') })
  }

  if (loading) return <div className="container"><p>Loading…</p></div>

  if (!user && mode !== 'me') {
    return (
      <div className="container">
        <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
        {mode === 'register' && <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />}
        <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
        <input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} />
        {mode === 'login' ? <button className="btn" onClick={handleLogin}>Login</button> : <button className="btn" onClick={handleRegister}>Register</button>}
        <div style={{marginTop:10}}>
          <a href="#/account" onClick={(e)=>{e.preventDefault(); setMode(mode==='login'?'register':'login')}}>{mode==='login'?'Create an account':'Have an account? Login'}</a>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <h2>My Account</h2>
      {!user && <div>
        <p>Not logged in — <a href="#/account" onClick={(e)=>{e.preventDefault(); setMode('login')}}>Login</a> or <a href="#/account" onClick={(e)=>{e.preventDefault(); setMode('register')}}>Register</a></p>
      </div>}

      {user && (
        <div>
          <p><strong>{user.name || user.email}</strong></p>
          <p>InBucks balance: ${user.inbucks?.toFixed(2) || '0.00'}</p>
          <div>
            <input type="number" value={topupAmount} onChange={e=>setTopupAmount(e.target.value)} placeholder="Amount" />
            <button className="btn" onClick={handleTopupViaVisa}>Top-up via Visa (mock)</button>
          </div>
        </div>
      )}

      {user && user.isAdmin && (
        <div style={{marginTop:20}}>
          <h3>Owner Dashboard — Product Management</h3>
          <button className="btn" onClick={loadProducts}>Load Products</button>
          <div style={{marginTop:10}}>
            <h4>Create Product</h4>
            <input placeholder="ID" value={newProduct.id} onChange={e=>setNewProduct({...newProduct,id:e.target.value})} />
            <input placeholder="Name" value={newProduct.name} onChange={e=>setNewProduct({...newProduct,name:e.target.value})} />
            <input placeholder="Price" type="number" value={newProduct.price} onChange={e=>setNewProduct({...newProduct,price:parseFloat(e.target.value)})} />
            <input placeholder="Stock" type="number" value={newProduct.stock} onChange={e=>setNewProduct({...newProduct,stock:parseInt(e.target.value)})} />
            <button className="btn" onClick={handleCreateProduct}>Create</button>
          </div>

          <div style={{marginTop:12}}>
            <h4>Products</h4>
            {products.map(p=> (
              <div key={p.id} style={{borderBottom:'1px solid #eee',padding:8}}>
                <div><strong>{p.name}</strong> — Stock: {p.stock || 0}</div>
                <div>
                  <input type="number" placeholder="New stock" onKeyDown={(e)=>{ if (e.key==='Enter'){ handleUpdateStock(p.id, Number(e.target.value)) } }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
