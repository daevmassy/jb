import React, { useEffect, useState } from 'react'

export default function Cart({ cart, remove, setCart }){
  const total = cart.reduce((s,i)=>s + i.price * i.qty, 0)
  const [method, setMethod] = useState('visa')
  const [card, setCard] = useState({ cardNumber:'', expiry:'', cvv:'' })
  const [ecophone, setEcophone] = useState('')
  const [ecoref, setEcoref] = useState(null)
  const [ecootp, setEcootp] = useState('')
  const [tokenUser, setTokenUser] = useState(null)

  useEffect(()=>{
    const t = localStorage.getItem('token')
    if (t) fetch('http://localhost:4000/api/auth/me', { headers: { Authorization: 'Bearer '+t } }).then(r=>r.json()).then(setTokenUser).catch(()=>setTokenUser(null))
  },[])

  function postOrder(customer){
    const payload = { items: cart, total, customer }
    fetch('http://localhost:4000/api/orders', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) })
      .then(r=>r.json())
      .then(data=>{
        if (data && data.id) {
          alert('Order placed: ' + data.id + '\nYou can track it on Track Order page');
          setCart([]);
        } else {
          alert('Order failed');
        }
      })
  }

  function handleCheckout(){
    const t = localStorage.getItem('token')
    if (method === 'inbucks'){
      if (!t) return alert('Please login to pay with InBucks')
      fetch('http://localhost:4000/api/payments/inbucks/pay', { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+t}, body: JSON.stringify({ amount: total }) })
          .then(r=>r.json()).then(d=>{ if (d && d.success) { postOrder({ userId: tokenUser?.id }); } else { alert(d.error || 'Payment failed'); } })
    } else if (method === 'visa'){
      fetch('http://localhost:4000/api/payments/visa/pay', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ ...card, amount: total }) })
          .then(r=>r.json()).then(d=>{ if (d && d.success) { postOrder({ paymentId: d.paymentId }); } else { alert(d.error || 'Card declined'); } })
    } else if (method === 'ecocash'){
      // init
      fetch('http://localhost:4000/api/payments/ecocash/init', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ phone: ecophone, amount: total }) })
        .then(r=>r.json()).then(d=>{ if (d && d.ref) { setEcoref(d.ref); alert('OTP sent (check server logs). Enter OTP to confirm.'); } else { alert(d.error || 'Failed'); } })
    }
  }

  function confirmEco(){
    fetch('http://localhost:4000/api/payments/ecocash/confirm', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ ref: ecoref, otp: ecootp }) })
      .then(r=>r.json()).then(d=>{ if (d && d.success) { postOrder({ paymentId: d.paymentId }); } else { alert(d.error || 'Failed'); } })
  }

  return (
    <div className="container">
      <h2>Your Cart</h2>
      {cart.length===0 && <p>Your cart is empty. <a href="#/shop">Shop now</a></p>}
      {cart.map(item=> (
        <div className="cart-item" key={item.id}>
          <div>{item.name} × {item.qty}</div>
          <div>${(item.price * item.qty).toFixed(2)}</div>
          <button className="btn small" onClick={()=>remove(item.id)}>Remove</button>
        </div>
      ))}
      <div className="cart-summary">
        <strong>Total: ${total.toFixed(2)}</strong>
      </div>

      <div style={{marginTop:12}}>
        <label>Payment method:</label>
        <select value={method} onChange={e=>setMethod(e.target.value)}>
          <option value="visa">Visa</option>
          <option value="ecocash">EcoCash</option>
          <option value="inbucks">InBucks</option>
        </select>

        {method === 'visa' && (
          <div>
            <input placeholder="Card number" value={card.cardNumber} onChange={e=>setCard({...card,cardNumber:e.target.value})} />
            <input placeholder="Expiry" value={card.expiry} onChange={e=>setCard({...card,expiry:e.target.value})} />
            <input placeholder="CVV" value={card.cvv} onChange={e=>setCard({...card,cvv:e.target.value})} />
          </div>
        )}

        {method === 'ecocash' && (
          <div>
            <input placeholder="Phone number" value={ecophone} onChange={e=>setEcophone(e.target.value)} />
            {ecoref && (
              <div>
                <input placeholder="OTP" value={ecootp} onChange={e=>setEcootp(e.target.value)} />
                <button className="btn" onClick={confirmEco}>Confirm EcoCash</button>
              </div>
            )}
          </div>
        )}

        <div style={{marginTop:8}}>
          <button className="btn btn-cta" onClick={handleCheckout} disabled={cart.length===0}>Pay & Place Order</button>
        </div>
      </div>
    </div>
  )
}
