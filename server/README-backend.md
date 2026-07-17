# Backend Notes

## JWT Auth
- Client must send: `Authorization: Bearer <token>`
- Middleware populates: `req.user = { id, email, role }`

## Logout
- Stateless: endpoint returns success; client should remove the token from storage.

## MongoDB
- Uses `MONGODB_URI` from `.env`.

## Admin Auth
- All admin routes require `role === 'admin'`.

## Validation
- Uses Zod schemas in `server/validators/*`.

