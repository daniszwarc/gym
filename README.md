# Fitness Workout Logger

A small mobile-first React + Vite workout logger designed to feel good on iPhone and work as an installable PWA.

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Open the local URL shown by Vite, usually `http://localhost:5173` or the next available port.

## Build for production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Install on iPhone

1. Make sure your iPhone is on the same Wi-Fi network as your computer.
2. Start the dev server and open the network URL shown in the terminal on your iPhone in Safari.
3. Tap the Share button in Safari.
4. Choose `Add to Home Screen`.
5. Launch the app from your home screen for the standalone PWA experience.

## Data storage

- All workouts, custom exercises, and the current draft workout are stored in `localStorage`.
- Data stays on the device and works offline after the app shell has been loaded once.

## Optional cloud sync

If you want multi-device sync and auth:

1. Copy `.env.example` to `.env.local`.
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. In Supabase SQL editor, run [supabase/schema.sql](/Users/daniszwarc/Desktop/Codex/0%20-%20First/supabase/schema.sql).
4. Restart the dev server.
5. Use the `History` screen to sign in with a magic link and upload or download your data.
