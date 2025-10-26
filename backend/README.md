# ShopEase Backend (Phase 1 MVP)

Node.js + Express service powering Phase 1 mobile-number authentication, shop discovery, ordering, and ratings workflows.

## Prerequisites

- Node.js 20+
- MongoDB instance (local or Atlas)
- SMS provider credentials (Twilio/local gateway) for OTP delivery

## Environment Variables

Create a `.env` file in `backend/` with:

```bash
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/shopease
JWT_SECRET=replace-with-secure-secret
JWT_EXPIRES_IN=7d
OTP_EXPIRY_MINUTES=5
OTP_RESEND_INTERVAL_SECONDS=60
SMS_PROVIDER_API_KEY=TODO
```

## Installation & Running

```bash
cd backend
npm install
npm run dev
```

The server starts on `http://localhost:4000` and exposes `/health` for readiness checks.

### Running Tests

```bash
npm test
```

Tests use Jest + supertest with an in-memory MongoDB instance (mongodb-memory-server). Ensure no production data is touched when running tests.

## Core API Endpoints

### Authentication
- `POST /auth/send-otp` – request OTP (mobile)
- `POST /auth/verify-otp` – verify OTP, receive JWT + user payload
- `POST /auth/update-profile` – complete profile with structured details (requires Bearer token)

### Shops
- `POST /shops/register` *(auth required)* – register or update shop with geolocation
- `GET /shops/nearby?lat=..&lng=..&radius=..` – list nearby shops with distance

### Products
- `POST /products` *(auth required)* – create product for owned shop
- `GET /products/shop/:shopId` – list products for a shop

### Orders
- `POST /orders` *(auth required)* – create order with delivery/trial preferences
- `GET /orders` *(auth required)* – fetch user’s orders
- `PATCH /orders/:orderId/status` *(auth required)* – update order status, optionally assign delivery partner

### Ratings
- `POST /ratings` *(auth required)* – submit/update rating for shop or product

### Notifications
- `POST /notifications` *(auth required)* – create notification (placeholder for system triggers)
- `GET /notifications/user/:userId` *(auth required)* – fetch user notifications
- `PATCH /notifications/:notificationId/read` *(auth required)* – mark notification read

### Delivery Partners (Placeholder)
- `POST /delivery-partners/register` *(auth required)* – onboard delivery partner account
- `PATCH /delivery-partners/:partnerId/status` *(auth required)* – update status

### Interactions (Analytics)
- `POST /interactions` *(auth required)* – log user interaction events (supports metadata for recommendations)

### Recommendations
- `GET /recommendations` *(auth required)* – fetch cached shop recommendations for the authenticated user

## Analytics Pipeline

The backend can publish interaction events to Kafka for downstream analytics and AI training.

- Configure brokers/client/topic via `.env` (`KAFKA_BROKERS`, `KAFKA_CLIENT_ID`, `KAFKA_ANALYTICS_TOPIC`).
- Interactions controller writes to MongoDB and emits to Kafka using `analytics.service`.
- Downstream consumers (Spark/Flink/warehouse loaders) should subscribe to `KAFKA_ANALYTICS_TOPIC` and persist events to the warehouse (e.g., BigQuery, Snowflake).
- Extend the producer to batch events or add retries as production hardening.
- Prometheus metrics available at `/metrics` include `kafka_interaction_events_sent_total`, `kafka_interaction_events_failed_total`, and publish latency histogram.

## Testing

_TODO_: add Jest-based unit and integration tests covering auth, shop discovery, and orders.

## Next Steps

1. Integrate real SMS provider in auth controller.
2. Add rate limiting, centralized error handling, and audit logging.
3. Expand order lifecycle (status transitions, delivery partner assignment).
4. Prepare analytics/event pipeline to support AI-driven recommendations and UI insights.
5. Enhance notification escalation rules based on delivery partner availability and pasal responses.

## QA Roadmap

- Increase integration coverage (orders, ratings, notifications, delivery partners).
- Add unit tests for utility functions (OTP throttling, JWT helpers).
- Incorporate contract testing for frontend-backend alignment (e.g., Pact, OpenAPI validation).
- Set up CI pipeline to run tests, lint, and security scans on every commit.
