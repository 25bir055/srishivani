# Shivani Silks REST API Documentation

Base URL: `http://localhost:5000/api/v1`

## Endpoints
- `GET /health` - Liveness health check
- `GET /ready` - Database readiness check
- `POST /auth/register` - Register customer account
- `POST /auth/login` - Login customer/admin
- `GET /products` - List products with category, flag, and search filters
- `GET /products/:slug` - Product details by slug
- `POST /orders` - Create order
- `POST /orders/track` - Track order by Order # and Phone #
- `PATCH /orders/:id/status` - Admin order status update
- `POST /custom-requests` - Submit custom saree design request
