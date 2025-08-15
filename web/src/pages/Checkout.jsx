import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import { api, storage, formatINR } from '../api'

export default function Checkout(){
  const cart = storage.getCart()
  const [addr, setAddr] = useState(storage.getAddress() || { name:'', phone:'', line1:'', city:'', pincode:'' })
  const [mode, setMode] = useState('COD')
  const navigate = useNavigate()
  const total = cart.reduce((s,c)=> s + c.price * c.qty, 0)

  const submit = async () => {
    storage.setAddress(addr)
    const payload = { items: cart, address: addr, paymentMode: mode }
    const res = await api.post('/checkout', payload)
    const order = res.data.order
    // WhatsApp Click-to-Chat message prefill
    const text = encodeURIComponent(`Order *${order.orderId}*\nName: ${addr.name}\nPhone: ${addr.phone}\nAddress: ${addr.line1}, ${addr.city} - ${addr.pincode}\nItems: ${order.items.map(i=> i.name+' x'+i.qty).join(', ')}\nTotal: ${formatINR(order.total)}\nPayment: ${mode}`)
    const whatsappLink = `https://wa.me/?text=${{text}}`
    storage.clearCart()
    navigate('/success?orderId='+order.orderId+'&wa='+encodeURIComponent(whatsappLink)+'&total='+order.total)
  }

  if (cart.length===0) return (
    <div>
      <Nav count={0} />
      <main className="max-w-3xl mx-auto px-4 py-6"><p>Your cart is empty.</p></main>
    </div>
  )

  return (
    <div>
      <Nav count={cart.reduce((s,c)=>s+c.qty,0)} />
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <h1 className="text-2xl font-semibold">Checkout</h1>
        <div className="bg-white rounded-2xl shadow p-4 space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <input className="border rounded-xl p-2" placeholder="Full Name" value={addr.name} onChange={e=>setAddr({...addr,name:e.target.value})} />
            <input className="border rounded-xl p-2" placeholder="Phone" value={addr.phone} onChange={e=>setAddr({...addr,phone:e.target.value})} />
            <input className="border rounded-xl p-2 sm:col-span-2" placeholder="Address Line" value={addr.line1} onChange={e=>setAddr({...addr,line1:e.target.value})} />
            <input className="border rounded-xl p-2" placeholder="City" value={addr.city} onChange={e=>setAddr({...addr,city:e.target.value})} />
            <input className="border rounded-xl p-2" placeholder="Pincode" value={addr.pincode} onChange={e=>setAddr({...addr,pincode:e.target.value})} />
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2"><input type="radio" checked={mode==='COD'} onChange={()=>setMode('COD')} /> Cash on Delivery</label>
            <label className="flex items-center gap-2"><input type="radio" checked={mode==='ONLINE'} onChange={()=>setMode('ONLINE')} /> Online (test)</label>
          </div>
          <div className="flex justify-between items-center">
            <div className="text-xl font-semibold">Total: {formatINR(total)}</div>
            <button onClick={submit} className="rounded-2xl bg-black text-white px-4 py-2">Place Order</button>
          </div>
        </div>
      </main>
    </div>
  )
}
