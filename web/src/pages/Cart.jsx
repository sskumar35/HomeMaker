import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import { storage, formatINR } from '../api'

export default function Cart(){
  const [cart, setCart] = useState(storage.getCart())

  useEffect(() => storage.setCart(cart), [cart])

  const inc = (i) => setCart(cart.map((c,idx)=> idx===i ? { ...c, qty: c.qty+1 } : c))
  const dec = (i) => setCart(cart.map((c,idx)=> idx===i ? { ...c, qty: Math.max(1, c.qty-1) } : c))
  const del = (i) => setCart(cart.filter((_,idx)=> idx!==i))

  const total = cart.reduce((s,c)=> s + c.price * c.qty, 0)

  return (
    <div>
      <Nav count={cart.reduce((s,c)=>s+c.qty,0)} />
      <main className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-semibold mb-4">Your Cart</h1>
        {cart.length === 0 ? (
          <p>Your cart is empty. <Link className="underline" to="/">Shop now</Link></p>
        ) : (
          <div className="bg-white rounded-2xl shadow p-4">
            {cart.map((c,i)=>(
              <div key={i} className="flex items-center gap-4 py-3 border-b last:border-none">
                <img src={c.image} alt={c.name} className="w-20 h-24 object-cover rounded-lg" />
                <div className="flex-1">
                  <div className="font-medium">{c.name}</div>
                  <div className="text-sm text-gray-500">Size: {c.size}</div>
                  <div className="text-sm">{formatINR(c.price)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={()=>dec(i)} className="px-3 py-1 rounded-lg border">-</button>
                  <span>{c.qty}</span>
                  <button onClick={()=>inc(i)} className="px-3 py-1 rounded-lg border">+</button>
                </div>
                <button onClick={()=>del(i)} className="px-3 py-1 rounded-lg border">Remove</button>
              </div>
            ))}
            <div className="flex justify-between items-center mt-4">
              <div className="text-xl font-semibold">Total: {formatINR(total)}</div>
              <Link to="/checkout" className="rounded-2xl bg-black text-white px-4 py-2">Checkout</Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
