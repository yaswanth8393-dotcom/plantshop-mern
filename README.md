# Leafy Lane: Plant Shop (MERN)

React (Vite) + Express + MongoDB (Mongoose) e-commerce site for plants, pots, manure and garden accessories.

## Folder structure
```
plant-shop/
├── index.html
├── package.json
├── vite.config.js
├── backend/
│   ├── server.js        # Express API
│   ├── data/products.js # All 43 sample products (edit here)
│   ├── seed.js          # Reloads the sample products
│   ├── models/          # Product.js, Order.js (Mongoose)
│   ├── .env
│   └── package.json
└── src/
    ├── main.jsx, App.jsx, App.css, index.css, utils.js
    ├── context/CartContext.jsx
    └── components/ (Navbar, Hero, ProductCard, ProductModal, CartDrawer, Checkout, Footer, ProductArt)
```

## Run it

1. Start MongoDB (local service) or put an Atlas URI in `backend/.env`.
2. Backend (terminal 1):
   ```bash
   cd backend
   npm install
   npm run seed     # loads the sample products (run once)
   npm run dev
   ```
3. Frontend (terminal 2, project root):
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

## API
| Method | Endpoint            | Description                                  |
|--------|---------------------|----------------------------------------------|
| GET    | /api/products       | List products (?category=&search=&sort=)     |
| GET    | /api/products/:id   | One product                                  |
| POST   | /api/products       | Add a product (header `x-admin-key`)         |
| POST   | /api/orders         | Place an order (prices checked server-side)  |
| GET    | /api/orders/:id     | Get an order                                 |

## Adding more products
Edit the list in `backend/data/products.js` and run `npm run seed`, or POST to `/api/products`
with the header `x-admin-key: <ADMIN_KEY from .env>`.
## Real product photos
Copy photos into `public/images/` named after the product (exact names are in `public/images/FILENAMES.txt`, e.g. `monstera-deliciosa.jpg`). They show up automatically, no re-seeding needed. Products without a photo keep their drawn illustration.

The backend also fills an empty database with the sample products automatically the first time it starts.
