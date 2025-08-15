import { Link } from 'react-router-dom'
export default function Nav({ count=0 }){
  return (
    <header className="bg-white shadow sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold">Ladies Kurtis</Link>
        <nav className="flex items-center gap-4">
          <Link to="/" className="hover:underline">Shop</Link>
          <Link to="/cart" className="relative">
            Cart
            <span className="ml-1 text-sm bg-black text-white rounded-full px-2 py-0.5">{count}</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
