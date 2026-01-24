# Supabase Authentication - Quick Start

## 1. Install Dependencies (Already Done ✓)

```bash
npm install @supabase/supabase-js
```

## 2. Set Up Environment Variables

Create a `.env` file in your project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Get these values from: **Supabase Dashboard > Settings > API**

## 3. Use the Authentication Modal

### Basic Usage

```tsx
import { useState } from "react";
import { AuthModalSupabase } from "@/app/components/auth-modal-supabase";

function YourComponent() {
  const [showAuth, setShowAuth] = useState(false);

  return (
    <>
      <button onClick={() => setShowAuth(true)}>Sign In</button>

      <AuthModalSupabase
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        onLoginSuccess={(user) => {
          console.log("User logged in:", user);
          // Handle successful login
        }}
      />
    </>
  );
}
```

### With Auth State Management

```tsx
import { useAuth } from "@/hooks/useAuth";
import { AuthModalSupabase } from "@/app/components/auth-modal-supabase";

function App() {
  const { user, loading, isAuthenticated, signOut } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      {isAuthenticated ? (
        <>
          <p>Welcome, {user?.phone || user?.email}!</p>
          <button onClick={signOut}>Sign Out</button>
        </>
      ) : (
        <button onClick={() => setShowAuth(true)}>Sign In</button>
      )}

      <AuthModalSupabase
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        onLoginSuccess={(user) => {
          console.log("User logged in:", user);
          setShowAuth(false);
        }}
      />
    </div>
  );
}
```

## 4. Add OAuth Callback Route

Add this to your router configuration:

```tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthCallback } from "@/app/components/AuthCallback";

function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        {/* Other routes */}
      </Routes>
    </BrowserRouter>
  );
}
```

## 5. Configure Supabase (One-Time Setup)

### Enable Phone Authentication

1. Go to **Supabase Dashboard > Authentication > Providers**
2. Enable **Phone** provider
3. Add your Twilio credentials:
   - Account SID
   - Auth Token
   - Phone Number

### Enable Google OAuth

1. Create Google OAuth credentials at [Google Cloud Console](https://console.cloud.google.com/)
2. Go to **Supabase Dashboard > Authentication > Providers**
3. Enable **Google** provider
4. Add your Client ID and Client Secret
5. Add redirect URL: `https://your-project-id.supabase.co/auth/v1/callback`

### Enable Apple Sign-In

1. Create Apple Service ID at [Apple Developer](https://developer.apple.com/)
2. Go to **Supabase Dashboard > Authentication > Providers**
3. Enable **Apple** provider
4. Add your Service ID, Team ID, Key ID, and Private Key

## 6. Test Authentication

### Phone Authentication

1. Click "Sign In"
2. Enter phone number (e.g., +255712345678)
3. Click "Continue with Phone"
4. Enter the OTP received via SMS
5. Success! You're authenticated

### Google Sign-In

1. Click "Sign In"
2. Click "Continue with Google"
3. Select your Google account
4. You'll be redirected back and authenticated

### Apple Sign-In

1. Click "Sign In"
2. Click "Continue with Apple"
3. Sign in with Apple ID
4. You'll be redirected back and authenticated

## Authentication Methods Available

- ✅ **Phone/SMS Authentication** - OTP-based verification
- ✅ **Google OAuth** - Sign in with Google account
- ✅ **Apple Sign-In** - Sign in with Apple ID

## API Reference

### authService

Located in `src/services/supabase.ts`

```tsx
// Sign in with phone
await authService.signInWithPhone("+255712345678");

// Verify OTP
await authService.verifyOTP("+255712345678", "123456");

// Sign in with Google
await authService.signInWithGoogle();

// Sign in with Apple
await authService.signInWithApple();

// Sign out
await authService.signOut();

// Get current session
await authService.getSession();

// Get current user
await authService.getUser();

// Listen to auth changes
authService.onAuthStateChange((event, session) => {
  console.log("Auth event:", event, session);
});
```

### useAuth Hook

Located in `src/hooks/useAuth.ts`

```tsx
const {
  user, // Current user object
  loading, // Loading state
  error, // Error message
  isAuthenticated, // Boolean authentication status
  signOut, // Sign out function
  updateProfile, // Update user profile
  refreshSession, // Refresh session
} = useAuth();
```

## Troubleshooting

### "Supabase credentials are missing"

- Make sure `.env` file exists in project root
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set
- Restart development server after adding env variables

### Phone OTP not received

- Check Twilio credentials in Supabase dashboard
- Verify phone number is in international format (+255...)
- Check Twilio account balance and SMS delivery logs

### OAuth not working

- Verify redirect URLs are configured correctly
- Check OAuth credentials in Supabase dashboard
- Ensure `/auth/callback` route is set up
- Clear browser cookies and try again

## Next Steps

1. ✅ Installed Supabase
2. ⬜ Configure environment variables
3. ⬜ Set up Supabase project
4. ⬜ Enable authentication providers
5. ⬜ Test authentication
6. ⬜ Deploy to production

For detailed setup instructions, see [SUPABASE_AUTH_SETUP.md](./SUPABASE_AUTH_SETUP.md)
