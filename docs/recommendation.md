# Recommendation Service Specification

## Objective
Leverage user interactions, profile preferences, and shop metadata to produce personalized shop recommendations surfaced across ShopEase experiences.

## Data Sources
- **MongoDB**
  - `users`: profile preferences, location, userType.
  - `shops`: shopType, services, delivery radius, ratings.
  - `userrecommendations`: denormalized recommendation cache.
- **Kafka Topic** (`KAFKA_ANALYTICS_TOPIC`)
  - Interaction events from `/interactions` endpoint.
  - Example payload:
    ```json
    {
      "eventType": "shop.view",
      "userId": "<userObjectId>",
      "metadata": { "shopId": "<shopObjectId>", "source": "web" },
      "occurredAt": "2025-10-26T14:00:00Z",
      "sessionId": "abc123"
    }
    ```

## Event Processing Flow
1. Kafka consumer subscribes to `KAFKA_ANALYTICS_TOPIC` using group id `shopease-recommendation`.
2. For each interaction event, compute incremental score deltas based on `eventType` weighting:
   - `shop.view`: +1
   - `product.click`: +2
   - `order.completed`: +5
   - `rating.submit`: +3
3. Update `userrecommendations` document for the user, upserting shop scores and normalizing to capped list (top-N).
4. Persist `lastComputedAt` and optional metadata (e.g., last event types contributing to the score).

## Client Instrumentation
- **Web**: `shops/ShopsPage` logs `shop.view` (list impressions) and `shop.marker_click` via `/interactions` service.
- **Mobile**: `ShopsScreen` logs initial impressions and location permission denials.
- Extend instrumentation across product detail, add-to-cart, order confirmation, and rating flows to enrich event coverage.

## Testing Strategy
- Unit test scoring helpers (e.g., normalization, weight application) with deterministic fixtures.
- Mock Kafka consumer for worker integration tests, asserting upserts into `userrecommendations`.
- Use in-memory MongoDB (mongodb-memory-server) to verify end-to-end processing from interaction payload to recommendation document.
- Add regression tests for notification cascade and delivery assignment (see `orderNotification.test.js`).

## ML Feature Pipeline
- Consume `interactions_raw` table in warehouse and join with user profiles, shop metadata, and order history.
- Build daily feature aggregates (e.g., views_last_7_days, orders_conversion_rate) and store in `features_user_shop` table.
- Train recommender models (matrix factorization, boosted trees) using orchestrated pipelines (Airflow/Prefect) and export batch scores back to MongoDB/Snowflake.
- Deploy real-time re-ranking service combining model scores with proximity, availability, and UI context.
  - Phase 2 goal: combine base score with factors (`0.5*modelScore + 0.3*distanceScore + 0.2*availabilityScore`).
  - Integrate notification signal (acknowledged/declined) to penalize shops that repeatedly decline orders.

## API Contract (Future)
Expose `GET /recommendations/:userId` to retrieve cached recommendations, with optional query params:
- `limit` (default 10)
- `filter=deliveryEnabled|trialAvailable`

## Deployment Considerations
- Worker process runs separately from API (`npm run recommendation:worker`).
- Configure Kafka brokers via environment variables.
- For cloud deployment, connect consumer output to warehouse (BigQuery/Snowflake) for analytical modeling.
- Implement retry + DLQ (dead-letter queue) in production for failed events.

## Next Enhancements
- Integrate collaborative filtering / matrix factorization model (e.g., using Spark or Vertex AI) with batch scoring dumps.
- Add real-time re-ranking layer that incorporates user proximity and shop availability.
- Track feature flag to toggle recommendation strategies per cohort.
