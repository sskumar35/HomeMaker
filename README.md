# Ladies Kurtis – Web + Mobile + Server (Ready to Deploy)

Monorepo containing:
- **web/** – React (Vite + Tailwind). Product browse, cart, checkout, address form, payment mode, WhatsApp share.
- **mobile/** – Expo React Native app with same flow and WhatsApp click-to-chat.
- **server/** – Node/Express API with `/products`, `/checkout`, and optional Stripe payment intent.

## Quick Start (Local)

### 1) API Server
```bash
cd server
cp .env.example .env  # set CORS_ORIGIN to your web dev URL if needed
npm install
npm run start
# Server runs on http://localhost:5000
```

### 2) Web App
```bash
cd web
cp .env.example .env  # set VITE_API_URL to your server URL
npm install
npm run dev
```

### 3) Mobile App (Expo)
```bash
cd mobile
cp .env.example .env  # set EXPO_PUBLIC_API_URL to your server URL
npm install
npm run start
# Use Expo Go or run on emulator
```

## Deploy

- **Server**: Deploy to Render/Railway/Heroku/Node host. Expose port and set env `PORT`, `CORS_ORIGIN`, optional `STRIPE_SECRET_KEY`.
- **Web**: `npm run build` then deploy `/dist` to Vercel/Netlify/Static host. Ensure `VITE_API_URL` points to your live server URL.
- **Mobile**: Build with EAS or `expo run:android`/`expo run:ios`. Ensure `EXPO_PUBLIC_API_URL` points to your live server URL.

## WhatsApp Integration
We use **Click-to-Chat** links to prefill the order details. On order success:
- Web shows a **Send on WhatsApp** button (opens `https://wa.me/?text=...`).
- Mobile opens WhatsApp via `Linking.openURL(...)`.

To send **automated** WhatsApp messages server-side, configure WhatsApp Business API (Meta) or Twilio WhatsApp and call their API from the `/checkout` handler (credentials required).

## Payments
- Default **COD** or **Online (test)**. For real online payments, set `STRIPE_SECRET_KEY` and create a payment intent via `/payment/intent`, then confirm on the client.
- For India-native gateways (e.g., **Razorpay**), integrate their Checkout script on the web and Native SDK on mobile similarly.

## Folder Structure
```
kurtis-shop/
  web/            # Vite React + Tailwind UI
  mobile/         # Expo React Native app
  server/         # Express API
  shared/products.json
```

## Notes
- Products are served from `shared/products.json`. Replace images and data with your catalog.
- This template focuses on clarity and speed-to-deploy; add authentication, orders DB, admin panel, etc., as your next steps.
