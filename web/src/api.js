import axios from 'axios';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const api = axios.create({ baseURL: BASE });
export const storage = {
  getCart: () => JSON.parse(localStorage.getItem('cart') || '[]'),
  setCart: (c) => localStorage.setItem('cart', JSON.stringify(c)),
  clearCart: () => localStorage.removeItem('cart'),
  setAddress: (a) => localStorage.setItem('address', JSON.stringify(a)),
  getAddress: () => JSON.parse(localStorage.getItem('address') || '{}'),
}
export const formatINR = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);
