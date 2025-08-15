import React, { useEffect, useState } from 'react'
import { api, storage, formatINR } from '../api'
import Nav from '../components/Nav.jsx'
import { Link } from 'react-router-dom'

export default function Shop(){
  const [items, setItems] = useState([])
  const [cart, setCart] = useState(storage.getCart())

  useEffect(() => {
    api.get('/products').then(res => setItems(res.data)).catch(() => setItems([]))
  }, [])

  useEffect(() => storage.setCart(cart), [cart])

  const add = (p) => {
    const existing = cart.find(c => c.id === p.id && c.size === (p.sizes?.[0] || 'M'))
    if (existing){
      setCart(cart.map(c => c === existing ? { ...c, qty: c.qty + 1 } : c))
    } else {
      setCart([...cart, { id: p.id, name: p.name, price: p.price, image: p.image, size: p.sizes?.[0] || 'M', qty: 1 }])
    }
  }

  return (
    <div>
      <Nav count={cart.reduce((s,c)=>s+c.qty,0)} />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-semibold mb-4">New Arrivals</h1>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map(p => (
            <div key={p.id} className="bg-white rounded-2xl shadow p-3 flex flex-col">
              <img src={p.image} alt={p.name} className="rounded-xl aspect-[4/5] object-cover"/>
              <div className="mt-3 flex-1">
                <h3 className="font-medium">{p.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{p.description}</p>
                <div className="mt-1 text-lg font-semibold">{formatINR(p.price)}</div>
              </div>
              <button onClick={() => add(p)} className="mt-3 w-full rounded-2xl bg-black text-white py-2">Add to Cart</button>
            </div>
          ))}
        </div>
        <div className="mt-6 text-right">
          <Link to="/cart" className="underline">Go to Cart →</Link>
        </div>
      </main>
    </div>
  )
}
