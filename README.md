# Ecommerce Store Backend (Node.js + Express + MongoDB)

Backend-only implementation for an ecommerce app with:
- User authentication (bcrypt + JWT)
- Protected routes
- Product, Cart, Order data models
- Admin APIs (role-based)
- Validation (Zod) + centralized error handling

## Project Structure
```text
server/
  app.js
  server.js
  config/
    db.js
  models/
    User.js
    Product.js
    Cart.js
    Order.js
  controllers/
    authController.js
    productController.js
    cartController.js
    orderController.js
    adminController.js
  routes/
    index.js
    authRoutes.js
    productRoutes.js
    cartRoutes.js
    orderRoutes.js
    adminApiIndex.js
    adminRoutes.js
  middleware/
    authMiddleware.js
    validateRequest.js
    errorHandler.js
  validators/
    authSchemas.js
    cartSchemas.js
    orderSchemas.js
  utils/
    jwt.js
    password.js
    asyncHandler.js
    errors/ApiError.js
```

## Requirements
- Node.js 18+ recommended
- MongoDB running locally or a reachable MongoDB URI

## Environment Variables
Create a `.env` file in the project root:

```bash
# Mongo
MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce_store

# JWT
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d

# Password hashing
BCRYPT_SALT_ROUNDS=10

# Server
PORT=5000
```

## Install
```bash
npm install
```

## Run Development
```bash
npm run dev
```

## Production Run
```bash
npm start
```

## API Endpoints
### Health
- `GET /api/health`

### Auth
- `POST /api/auth/register`
  - body: `{ name, email, password, role? }`
- `POST /api/auth/login`
  - body: `{ email, password }`
- `POST /api/auth/logout`
  - Stateless logout: client discards token.

### Products
- `GET /api/products`
- `GET /api/products/:productId`

Admin (role=`admin`) also supports:
- `POST /api/admin/products`
- `PUT /api/admin/products/:productId`
- `DELETE /api/admin/products/:productId`

### Cart (JWT required)
- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:cartItemId`
- `DELETE /api/cart/items/:productId`

### Orders (JWT required)
- `POST /api/orders/from-cart`
- `GET /api/orders`

### Admin (JWT required, role=`admin`)
- `GET /api/admin/dashboard`
- `GET /api/admin/products`
- `POST /api/admin/products`
- `PUT /api/admin/products/:productId`
- `DELETE /api/admin/products/:productId`
- `GET /api/admin/orders`
- `PATCH /api/admin/orders/:orderId/status`
- `GET /api/admin/users`

## Validation & Error Handling
- Request validation uses **Zod** via `validateRequest()` middleware.
- Errors are formatted via `server/middleware/errorHandler.js`.

## Security Notes / Best Practices (Recommended)
1. **JWT secret** must be long and random.
2. Consider adding **refresh tokens** + token revocation/blacklist.
3. Consider rate limiting on auth endpoints.
4. Avoid returning internal error details in production.
5. Validate and sanitize all user input (Zod already helps).

## Performance Notes
- Admin list endpoints implement pagination (`page`, `limit`).
- Product search/admin search use indexed fields where appropriate (add MongoDB indexes if needed).

## Deployment Guide (Example)
For typical deployment:
1. Set environment variables in your hosting platform.
2. Use a process manager (PM2) or your platform’s service runner.
3. Ensure MongoDB is reachable from the deployed environment.

## Future Improvements
- Add refresh tokens + logout token revocation
- Add `orders/{id}` detail endpoint
- Add payment integration + order status transitions
- Improve cart item identification consistency
- Add request rate limiting and security headers (helmet)
- Add tests (Jest + Supertest)
- Add OpenAPI/Swagger documentation
```

