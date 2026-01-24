# OddBora Mobile Native App

React Native mobile application for the OddBora prediction market platform, built with Expo and TypeScript.

## Features

-  **Authentication**: Supabase-powered login/registration
-  **Prediction Markets**: Browse and place bets on prediction markets
-  **Wallet Management**: Track balance and betting history
-  **User Profiles**: View stats and manage account
-  **Admin Panel**: Manage predictions and users (admin only)
-  **Native UI**: Optimized for Android and iOS

## Prerequisites

- Node.js 16+ and npm
- Android Studio (for Android development)
- Expo CLI
- Supabase account

## Installation

1. Navigate to the project directory:
```
cd "e:\OddBora Mobile App Development\OddBoraMobileNative"
```

2. Install dependencies:
```
npm install
```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update with your Supabase credentials:
     ```
     EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
     EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

## Running the App

### Development Mode

Start the Expo development server:
```
npm start
```

### Android (with Android Studio)

1. Make sure Android Studio is installed and configured
2. Start an Android emulator or connect a physical device
3. Run:
```
npm run android
```

### iOS (macOS only)

```
npm run ios
```

### Web

```
npm run web
```

## Project Structure

```
OddBoraMobileNative/
 src/
    screens/          # App screens
       HomeScreen.tsx
       LoginScreen.tsx
       RegisterScreen.tsx
       PredictionsScreen.tsx
       PredictionDetailScreen.tsx
       ProfileScreen.tsx
       AdminScreen.tsx
    navigation/       # Navigation configuration
       AppNavigator.tsx
    components/       # Reusable components
    services/         # API services
       supabase.ts
    hooks/           # Custom React hooks
       useAuth.ts
    types/           # TypeScript type definitions
       index.ts
    utils/           # Helper functions
 App.tsx              # Main app component
 package.json
```

## Key Technologies

- **Expo**: React Native development framework
- **React Navigation**: Native navigation library
- **React Native Paper**: Material Design components
- **Supabase**: Backend and authentication
- **TypeScript**: Type-safe development
- **Expo Vector Icons**: Icon library

## Supabase Setup

1. Create tables in your Supabase project:
   - `predictions`
   - `bets`
   - `users`
   - `payments`
   - `chat_messages`

2. Enable authentication in Supabase dashboard
3. Update Row Level Security (RLS) policies as needed

## Android Studio Setup

1. Install Android Studio
2. Open Android SDK Manager and install:
   - Android SDK Platform-Tools
   - Android SDK Build-Tools
   - Android Emulator
   - At least one Android SDK Platform (API 31+ recommended)

3. Set up Android emulator:
   - Open AVD Manager in Android Studio
   - Create a new virtual device
   - Select a system image (API 31+ recommended)
   - Finish setup and launch the emulator

4. Run the app:
```
npm run android
```

## Building for Production

### Android APK/Bundle

```
eas build --platform android
```

### iOS (requires Apple Developer account)

```
eas build --platform ios
```

## Troubleshooting

### Metro bundler issues
```
npm start -- --reset-cache
```

### Android build errors
```
cd android && ./gradlew clean && cd ..
npm run android
```

### Clear Expo cache
```
expo start -c
```

## Next Steps

1. Configure Supabase backend (see main project's README_SUPABASE.md)
2. Set up payment integration
3. Configure Twilio for SMS notifications
4. Customize branding and theme
5. Add additional features as needed

## Related Documentation

- See the main web app in the parent directory for backend setup
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [Supabase Documentation](https://supabase.com/docs)

## Support

For issues or questions, refer to the main project documentation or contact the development team.
