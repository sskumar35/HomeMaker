import React from 'react'
import { useLocation, Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import { formatINR } from '../api'

export default function Success(){
  const q = new URLSearchParams(useLocation().search)
  const orderId = q.get('orderId')
  const wa = q.get('wa')
  const total = Number(q.get('total') || 0)

  return (
    <div>
      <Nav count={0} />
      <main className="max-w-3xl mx-auto px-4 py-10 text-center space-y-4">
        <h1 className="text-2xl font-semibold">Thank you! 🎉</h1>
        <p>Your order <b>{orderId}</b> is placed successfully.</p>
        <p>Total: <b>{formatINR(total)}</b></p>
        <div className="flex gap-3 justify-center">
          <a className="rounded-2xl bg-green-600 text-white px-4 py-2" href={wa} target="_blank" rel="noreferrer">Send on WhatsApp</a>
          <Link to="/" className="rounded-2xl border px-4 py-2">Continue Shopping</Link>
        </div>
      </main>
    </div>
  )
}
