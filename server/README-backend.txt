Backend implementation summary (API only)

Routes mounted under /api:
- GET /api/health
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout (stateless)
- GET /api/products (public)
- GET /api/products/:productId (public)
- POST /api/products (admin, protected)
- PUT /api/products/:productId (admin, protected)
- DELETE /api/products/:productId (admin, protected)
- GET /api/cart (protected)
- POST /api/cart/items (protected)
- PATCH /api/cart/items/:cartItemId (protected)
- DELETE /api/cart/items/:productId (protected)
- POST /api/orders/from-cart (protected)
- GET /api/orders (protected)

Environment variables expected:
- MONGODB_URI
- JWT_SECRET
- JWT_EXPIRES_IN (optional, default 1d)
- BCRYPT_SALT_ROUNDS (optional, default 10)

