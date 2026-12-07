# Inventory Management – React Admin Frontend (client)

React (Vite) version of the admin panel for the Express/MongoDB backend.

## Run

```bash
npm install
npm run dev        # http://localhost:5173  (proxies /api to http://localhost:5000)
npm run build      # production build in dist/
```

Start the backend first (`npm run dev` inside `server/`).

## Config (.env)

Copy `.env.example` to `.env`.

- `VITE_API_URL` – leave empty when the frontend is served from the same origin as the API,
  or set e.g. `https://your-backend.onrender.com` when hosted separately.

## Pages / API used

| Page | Endpoints |
|------|-----------|
| Login | POST /api/auth/login (stores JWT in localStorage) |
| Dashboard | GET /products, /suppliers, /products/low-stock, /inventory |
| Products | GET/POST /products, PUT/DELETE /products/:id |
| Suppliers | GET/POST /suppliers, PUT/DELETE /suppliers/:id |
| Inventory | GET /inventory, /inventory/confirmed-orders, POST /inventory/stock-in, /inventory/stock-out |
| Orders | GET /orders, /order-items, PATCH /orders/:id (Confirmed / Rejected) |
| Reports | GET /products, /inventory |
| AI Assistant | POST /ai/chat |

For Vercel/Netlify/Render static hosting, add a rewrite of all paths to `/index.html`
so React Router deep links (e.g. /products) work on refresh.

## Customer portal

Same login page for everyone: the backend checks admin accounts first, then customers.
Customers register at `/register`, then see `/customer/dashboard`, `/customer/products`,
`/customer/cart` and `/customer/orders`. Customer pictures/icons are emoji placeholders
(see the comment in `src/pages/customer/CustomerDashboard.jsx` to swap in your own images).
Needs the updated backend files (auth, orders, middleware, server.js).
