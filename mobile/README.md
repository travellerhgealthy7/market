## ShopEase Mobile App (Expo)

React Native + Expo application delivering Phase 1 buyer experience: OTP login and location-based shop discovery.

### Getting Started

```bash
cd mobile
npm install
npx expo start
```

Use the Expo CLI prompt to launch on Android, iOS simulator, or web.

### Environment Variables

Create an `app.config.js` or use `.env` with the following runtime keys:

```bash
EXPO_PUBLIC_API_BASE_URL=http://localhost:4000
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_KEY
```

### Key Features

- OTP authentication reusing backend endpoints (`/auth/send-otp`, `/auth/verify-otp`)
- Persistent auth via Zustand + AsyncStorage
- Location permissions with `expo-location` and fallback defaults
- Nearby shop listing using `/shops/nearby`
- Profile completion screen capturing address, preferences, and seller details aligned with backend schema

### Profile Completion Feature

The mobile profile completion feature allows users to complete their profile information, including address, preferences, and seller details. This feature is aligned with the backend schema and provides a seamless user experience.

### Next Steps

- Add navigation tabs for Orders, Notifications, and Profile completion
- Integrate push notifications via Firebase Cloud Messaging
- Implement offline caching and error states for low-connectivity scenarios
- Share UI tokens/components with web for consistent attractive UI/UX
