# SparkPlan Web + Android

This is the mobile-first SparkPlan app for web, iOS browsers, desktop browsers, and Android packaging.

## Setup

1. Copy `.env.example` to `.env`.
2. Fill in the Firebase web API key.
3. Run `npm install`.
4. Run `npm run dev`.

## Android

The Android app uses Capacitor and the same React build:

```text
npm run android:init
npm run android:sync
npm run android:open
```

The shared backend is the existing Firebase project `sparkcouples-4b377`.
