# Quick Start Guide - TailorDesk

## After Upgrade - First Run

### 1. Clear Cache and Start Fresh
```bash
# Clear Expo cache
npx expo start --clear

# Or if you encounter issues, do a full clean:
rm -rf node_modules
yarn install
npx expo start --clear
```

### 2. Run on Different Platforms

#### Android
```bash
yarn android
# or
npx expo start --android
```

#### iOS
```bash
yarn ios
# or
npx expo start --ios
```

#### Web
```bash
yarn web
# or
npx expo start --web
```

### 3. Development Server
```bash
# Start the development server
yarn start
# or
npx expo start
```

## Common Commands

### Install Dependencies
```bash
yarn install
```

### Update Expo CLI (if needed)
```bash
npm install -g expo-cli@latest
```

### Check for Expo Updates
```bash
npx expo-doctor
```

## Troubleshooting

### Issue: Metro bundler errors
**Solution**: Clear cache and restart
```bash
npx expo start --clear
```

### Issue: Module not found errors
**Solution**: Reinstall dependencies
```bash
rm -rf node_modules yarn.lock
yarn install
```

### Issue: Native module errors
**Solution**: Rebuild the app
```bash
# For Android
cd android && ./gradlew clean && cd ..

# For iOS
cd ios && pod install && cd ..
```

### Issue: TypeScript errors
**Solution**: The app uses JavaScript (.js/.jsx) files, not TypeScript. TypeScript is only for type definitions.

## Project Structure

```
TailorDesk/
├── app/                    # App screens (Expo Router)
│   ├── _layout.jsx        # Root layout with tabs
│   ├── index.jsx          # Home screen (orders)
│   ├── customers.js       # Customer management
│   ├── entities.js        # Entity templates
│   ├── analytics.js       # Analytics dashboard
│   ├── create-order/      # Order creation flow
│   └── order-details/     # Order details view
├── components/            # Reusable components
│   ├── Button.jsx
│   ├── Input.jsx
│   └── OrderCard.jsx
├── services/              # Business logic
│   ├── database.js        # SQLite operations
│   └── notification.js    # Push notifications
├── constants/             # App constants
│   └── theme.js          # Design tokens
├── i18n/                  # Internationalization
│   └── config.js         # English/Gujarati translations
└── hooks/                 # Custom React hooks
```

## Features

- ✅ Customer Management (CRUD)
- ✅ Entity Templates (measurement fields)
- ✅ Order Management with status tracking
- ✅ Payment Recording (Khatabook)
- ✅ Analytics Dashboard
- ✅ Push Notifications for order reminders
- ✅ Bilingual Support (English/Gujarati)
- ✅ Offline-first with SQLite

## Tech Stack

- **Framework**: Expo SDK 54
- **UI**: React Native 0.81
- **Navigation**: Expo Router 4.0
- **Database**: expo-sqlite 15.0
- **Notifications**: expo-notifications 0.30
- **i18n**: react-i18next 15.2
- **Date Handling**: date-fns 4.1

---

