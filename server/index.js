import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
const stripeKey = process.env.STRIPE_SECRET_KEY || '';
const stripe = stripeKey ? new Stripe(stripeKey) : null;

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

// Load products from shared folder
const productsPath = path.join(__dirname, '..', 'shared', 'products.json');
const products = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));

app.get('/health', (req, res) => res.json({ ok: true, service: 'kurtis-server' }));

app.get('/products', (req, res) => {
  res.json(products);
});

// Mock checkout endpoint (calculates total and returns order id)
app.post('/checkout', (req, res) => {
  const { items, address, paymentMode } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  // Calculate total
  const detailed = items.map(i => {
    const p = products.find(pr => pr.id === i.id);
    if (!p) return null;
    return { ...p, qty: i.qty || 1, size: i.size || 'M' };
  }).filter(Boolean);
  const total = detailed.reduce((sum, p) => sum + p.price * p.qty, 0);
  const orderId = 'ORD-' + Math.random().toString(36).slice(2, 10).toUpperCase();
  const order = { orderId, total, items: detailed, address, paymentMode, status: 'PENDING' };

  // In a real app, persist order to DB. Here, we respond directly.
  res.json({ ok: true, order });
});

// Optional: create Stripe Payment Intent (test mode)
app.post('/payment/intent', async (req, res) => {
  try {
    if (!stripe) return res.status(400).json({ error: 'Stripe not configured' });
    const { amount } = req.body;
    if (!amount || amount < 1) return res.status(400).json({ error: 'Invalid amount' });
    const pi = await stripe.paymentIntents.create({
      amount,
      currency: 'inr',
      automatic_payment_methods: { enabled: true },
    });
    res.json({ clientSecret: pi.client_secret });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 kurtis-server running on http://localhost:${PORT}`);
});
