import React, { useState } from 'react'

export default function Track(){
  const [id,setId] = useState('')
  const [status,setStatus] = useState(null)

  const mockTrack = (orderId)=>{
    // simple mocked tracking
    const steps = [
      'Order received',
      'Packed at local facility',
      'Out for delivery',
      'Delivered'
    ]
    const idx = orderId.length % steps.length
    setStatus({orderId, events: steps.slice(0, idx+1)})
  }

  return (
    <div className="container">
      <h2>Track Order</h2>
      <p>Enter your order ID (e.g. ORD12345)</p>
      <input value={id} onChange={(e)=>setId(e.target.value)} placeholder="Order ID" />
      <button className="btn" onClick={()=>mockTrack(id)}>Track</button>

      {status && (
        <div className="tracking">
          <h3>Tracking {status.orderId}</h3>
          <ul>
            {status.events.map((e,i)=> <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}
    </div>
  )
}
