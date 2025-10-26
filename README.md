# ShopEase Platform

Multi-platform commerce experience enabling buyers to discover local pasals with try-on services, and sellers to manage shops/orders. Built with a shared Node.js backend, React web app, and React Native (Expo) mobile clients.

## Repository Structure

```
market/
├── backend/         # Node.js + Express API with MongoDB
├── frontend/        # Vite + React web app with Tailwind design system
├── mobile/          # Expo React Native app for Android/iOS
└── README.md        # Project overview (this file)
```

## Tech Stack Overview

| Layer        | Technology |
|--------------|------------|
| Backend      | Node.js, Express, MongoDB, JWT, Mongoose |
| Web Frontend | React 18, Vite, React Router, Zustand, Tailwind CSS, Google Maps API |
| Mobile       | React Native (Expo), React Navigation, Zustand, Expo Location |
| Notifications| Placeholder API ready for FCM/SMS integration |
| Testing      | Jest + supertest for backend integration tests |

Supports AI-ready events and emphasizes attractive UI/UX across web/mobile (memory: attractive UI/UX requirement).

## Quick Start

1. Clone repository to your machine.
2. For each app (`backend`, `frontend`, `mobile`), run `npm install` (Expo requires `npx expo start`).
3. Copy environment examples (`.env.example`) to real `.env` files and fill secrets.
4. Start backend first, then frontend/mobile pointing to same API base URL.

| App       | Command                      | Description |
|-----------|------------------------------|-------------|
| Backend   | `npm run dev`                | Starts Express API on port 4000 |
| Web       | `npm run dev`                | Starts Vite dev server on port 5173 |
| Mobile    | `npx expo start`             | Starts Expo bundler (use QR or emulator) |

## Key Features Implemented (Phase 1)

- OTP-based authentication with rate-limited requests and JWT sessions.
- Geospatial shop discovery, product management, orders, and ratings APIs.
- Smart notification scaffolding and delivery-partner placeholders.
- Web & mobile buyer experiences (OTP login, map/list shop discovery) with consistent design.
- Jest-supertest integration tests for auth and shop endpoints.

## Project Goals Alignment

- *Attractive UI/UX*: shared design system (Tailwind & React Native styles) for polished experiences.
- *AI recommendations*: data capture ready for personalization in subsequent phases.

## Contributing

1. Branch from `main`.
2. Follow existing coding style (ESLint/Prettier recommended).
3. Write/extend tests (`npm test` in backend) and ensure CI scripts pass.
4. Submit PR with summary of changes and screenshots for UI updates.

## Continuous Integration

GitHub Actions workflow at `.github/workflows/ci.yml` runs on pushes and pull requests:

- **Backend Tests**: installs backend deps and executes `npm test` (or `npm run test:ci`).
- **Frontend Stylelint**: installs frontend deps and runs `npm run lint:css`.

Extend the workflow with additional jobs (e.g., frontend unit tests, mobile checks) as the project grows.

## Roadmap Snapshot

- Phase 2: AR try-on MVP, service bookings, smart notifications, delivery partner integration.
- Phase 3: Advanced AR, payments, analytics dashboards, multilingual support, AI-driven insights.

See component READMEs (`backend/README.md`, `frontend/README.md`, `mobile/README.md`) for per-app instructions.
