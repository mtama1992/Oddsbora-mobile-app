# Supabase Authentication Setup Guide

This guide will help you integrate Supabase authentication with phone (SMS), Google, and Apple sign-in for the OddsBora mobile app.

## Prerequisites

- A Supabase account (sign up at [supabase.com](https://supabase.com))
- Node.js and npm installed
- Your OddsBora project set up

## Step 1: Create a Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Click "New Project"
3. Fill in your project details:
   - Project name: `oddbora-app`
   - Database password: (choose a strong password)
   - Region: Choose closest to your users (e.g., South Africa for Tanzania)
4. Click "Create new project"

## Step 2: Get Your Supabase Credentials

1. Once your project is created, go to **Settings** > **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://xxxxxxxxxxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

## Step 3: Configure Environment Variables

1. Create a `.env` file in your project root (if it doesn't exist)
2. Add your Supabase credentials:

```env
VITE_SUPABASE_URL=https://uusrvdzpusviexjqvlow.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_tFnffnQgqwYVAMEI9tdoVA_tlrZQ2qd
```

3. **Important**: Add `.env` to your `.gitignore` file to keep credentials secure

## Step 4: Configure Phone Authentication (SMS)

### Option A: Using Supabase Phone Auth (Recommended)

Supabase provides built-in phone authentication with Twilio integration.

1. Go to **Authentication** > **Providers** in your Supabase dashboard
2. Enable **Phone** provider
3. Configure Twilio:
   - **Account SID**: Get from [Twilio Console](https://console.twilio.com/)
   - **Auth Token**: Get from Twilio Console
   - **Phone Number**: Your Twilio phone number (must support SMS)
4. Click **Save**

### Twilio Setup

1. Sign up at [https://www.twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Get a phone number with SMS capabilities
3. For Tanzania, ensure your number can send to +255 country code
4. Copy your Account SID and Auth Token to Supabase

## Step 5: Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Google+ API**
4. Go to **Credentials** > **Create Credentials** > **OAuth 2.0 Client ID**
5. Configure consent screen:
   - Application name: `OddsBora`
   - User support email: Your email
   - Developer contact: Your email
6. Create OAuth Client ID:
   - Application type: **Web application**
   - Name: `OddsBora Web Client`
   - Authorized redirect URIs:
     ```
     https://your-project-id.supabase.co/auth/v1/callback
     ```
7. Copy **Client ID** and **Client Secret**

### Add to Supabase

1. Go to **Authentication** > **Providers** in Supabase dashboard
2. Enable **Google** provider
3. Paste your Google **Client ID** and **Client Secret**
4. Click **Save**

## Step 6: Configure Apple Sign-In

1. Go to [Apple Developer](https://developer.apple.com/)
2. Sign in with your Apple Developer account (requires paid membership)
3. Go to **Certificates, Identifiers & Profiles**
4. Create a **Service ID**:
   - Description: `OddsBora Web Auth`
   - Identifier: `com.oddbora.auth` (or your domain)
5. Enable **Sign in with Apple**
6. Configure domains and return URLs:
   - Domains: `your-project-id.supabase.co`
   - Return URLs: `https://your-project-id.supabase.co/auth/v1/callback`
7. Create a **Key** for Sign in with Apple:
   - Key Name: `OddsBora Auth Key`
   - Enable **Sign in with Apple**
   - Select your Service ID
8. Download the `.p8` key file

### Add to Supabase

1. Go to **Authentication** > **Providers** in Supabase dashboard
2. Enable **Apple** provider
3. Fill in:
   - **Services ID**: Your Service ID (e.g., `com.oddbora.auth`)
   - **Team ID**: Found in Apple Developer membership details
   - **Key ID**: From the key you created
   - **Private Key**: Content of the `.p8` file
4. Click **Save**

## Step 7: Configure Redirect URLs

For local development and production:

1. Go to **Authentication** > **URL Configuration** in Supabase
2. Add redirect URLs:
   ```
   http://localhost:5173/auth/callback
   http://localhost:5173
   https://yourdomain.com/auth/callback
   https://yourdomain.com
   ```

## Step 8: Test Authentication

### Using the New Component

Replace the old `AuthModal` with the new Supabase-powered version:

```tsx
import { AuthModalSupabase } from "@/app/components/auth-modal-supabase";

// In your component
<AuthModalSupabase
  isOpen={showAuthModal}
  onClose={() => setShowAuthModal(false)}
  onLoginSuccess={(user) => {
    console.log("User logged in:", user);
    // Handle successful login
  }}
/>;
```

### Test Each Method

1. **Phone Authentication**:
   - Enter a valid phone number (e.g., +255712345678)
   - You should receive an SMS with a 6-digit code
   - Enter the code to verify

2. **Google Sign-In**:
   - Click "Continue with Google"
   - Select your Google account
   - Authorize the app

3. **Apple Sign-In**:
   - Click "Continue with Apple"
   - Sign in with your Apple ID
   - Complete authorization

## Step 9: Handle Authentication State

Add authentication state management to your app:

```tsx
import { useEffect, useState } from 'react';
import { authService } from '@/services/supabase';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check for existing session
    authService.getSession().then(({ data }) => {
      if (data?.session) {
        setUser(data.session.user);
      }
    });

    // Listen for auth changes
    const { data: authListener } = authService.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        setUser(session?.user || null);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    // Your app
  );
}
```

## Security Best Practices

1. **Never commit `.env` file** to version control
2. **Use environment variables** for all sensitive data
3. **Enable RLS (Row Level Security)** on Supabase tables
4. **Validate phone numbers** on both client and server
5. **Rate limit** authentication attempts
6. **Use HTTPS** in production

## Troubleshooting

### Phone Auth Not Working

- Verify Twilio credentials are correct
- Check Twilio phone number is SMS-enabled
- Ensure phone number is in E.164 format (+255...)
- Check Twilio logs for delivery issues

### Google OAuth Not Working

- Verify redirect URI matches exactly
- Check OAuth consent screen is published
- Ensure Client ID and Secret are correct
- Clear browser cookies and try again

### Apple Sign-In Not Working

- Verify Service ID is correctly configured
- Check domain and return URL match
- Ensure `.p8` key is valid and not expired
- Confirm Team ID and Key ID are correct

## Production Considerations

1. **Phone Auth**:
   - Set up Twilio production account (trial has limitations)
   - Configure sender name for SMS
   - Consider using Twilio Verify for better deliverability

2. **OAuth**:
   - Update redirect URLs to production domain
   - Set up proper error handling
   - Implement session refresh logic

3. **Rate Limiting**:
   - Configure Supabase rate limits
   - Add client-side rate limiting
   - Monitor authentication attempts

## Additional Resources

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Twilio SMS Documentation](https://www.twilio.com/docs/sms)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Apple Sign-In Documentation](https://developer.apple.com/sign-in-with-apple/)

## Support

For issues specific to OddsBora authentication:

- Check the browser console for error messages
- Review Supabase dashboard logs
- Verify all environment variables are set correctly

For Supabase support:

- [Supabase Discord](https://discord.supabase.com)
- [Supabase GitHub Discussions](https://github.com/supabase/supabase/discussions)
