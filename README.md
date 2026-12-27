## Get started

Use Node.js 22.13+, 24.3+, or 26+.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the app:

   ```bash
   npm start
   ```

3. Check the Expo dependency set and project:

   ```bash
   npx expo install --check
   npx expo-doctor
   npm run check
   ```

Counters, drink history, theme, and mode preferences are stored locally. Existing saved counter data is migrated when loaded.

The Android native project is checked in. After changing Expo config or native dependencies, run `npx expo prebuild` and review the generated native changes before building.

## Build

### APK

```bash

```

### AAB

```bash
eas build -p android --local
```
