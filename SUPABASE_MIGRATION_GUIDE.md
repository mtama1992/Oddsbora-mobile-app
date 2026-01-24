# Supabase Authentication Migration Guide

This guide helps you migrate from the current localStorage-based authentication to Supabase authentication.

## 📋 What's New

### Features Added

✅ **Phone/SMS Authentication** - Secure OTP-based login via Twilio  
✅ **Google OAuth** - One-click sign in with Google  
✅ **Apple Sign-In** - Native Apple authentication  
✅ **Automatic Session Management** - No manual localStorage handling  
✅ **Token Refresh** - Automatic token renewal  
✅ **Multi-device Support** - Sessions sync across devices  
✅ **Enhanced Security** - Industry-standard JWT tokens

## 🔄 Migration Steps

### Step 1: Install Dependencies ✓

Already completed! Supabase is installed in your project.

### Step 2: Configure Environment

Add to your `.env` file:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Step 3: Choose Your Integration Approach

#### Option A: Use New Component Alongside Old One (Recommended)

Keep existing authentication working while testing Supabase:

```tsx
// In your App.tsx
import { AuthModal } from '@/app/components/auth-modal'; // Existing
import { AuthModalSupabase } from '@/app/components/auth-modal-supabase'; // New

// Use whichever you prefer
const [useSupabase, setUseSupabase] = useState(false);

{useSupabase ? (
  <AuthModalSupabase ... />
) : (
  <AuthModal ... />
)}
```

#### Option B: Full Migration

Replace all authentication code with Supabase.

## 📊 Feature Comparison

| Feature                  | Old Auth (LocalStorage)   | New Auth (Supabase)          |
| ------------------------ | ------------------------- | ---------------------------- |
| **Storage**              | localStorage              | Supabase + localStorage      |
| **Security**             | Basic (client-side only)  | Secure (server-verified JWT) |
| **Phone Auth**           | Custom Twilio integration | Built-in with Supabase       |
| **OAuth (Google/Apple)** | ❌ Not available          | ✅ Built-in                  |
| **Session Management**   | Manual                    | Automatic                    |
| **Multi-device Sync**    | ❌ No                     | ✅ Yes                       |
| **Token Refresh**        | ❌ No                     | ✅ Automatic                 |
| **Password Recovery**    | ❌ No                     | ✅ Built-in                  |
| **Rate Limiting**        | ❌ No                     | ✅ Built-in                  |
| **User Profiles**        | Manual localStorage       | Database-backed              |

## 🔧 Code Changes

### Authentication State

**OLD WAY:**

```tsx
const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

useEffect(() => {
  const savedUser = localStorage.getItem("loggedInUser");
  if (savedUser) {
    setLoggedInUser(JSON.parse(savedUser));
  }
}, []);
```

**NEW WAY:**

```tsx
import { useAuth } from "@/hooks/useAuth";

const { user, isAuthenticated, loading } = useAuth();
// No need for useEffect or localStorage
```

### Sign In

**OLD WAY:**

```tsx
const handleLogin = async () => {
  // Manual validation
  // Check localStorage
  // Update state
  setLoggedInUser(user);
  localStorage.setItem("loggedInUser", JSON.stringify(user));
};
```

**NEW WAY:**

```tsx
// Just open the modal - Supabase handles everything
<AuthModalSupabase
  isOpen={showAuth}
  onClose={() => setShowAuth(false)}
  onLoginSuccess={(user) => {
    // User is automatically authenticated
    console.log("Logged in:", user);
  }}
/>
```

### Sign Out

**OLD WAY:**

```tsx
const handleLogout = () => {
  setLoggedInUser(null);
  localStorage.removeItem("loggedInUser");
  // Manual cleanup
};
```

**NEW WAY:**

```tsx
const { signOut } = useAuth();

const handleLogout = async () => {
  await signOut();
  // Session cleaned up automatically
};
```

### Protected Content

**OLD WAY:**

```tsx
if (!loggedInUser) {
  return <div>Please log in</div>;
}
```

**NEW WAY:**

```tsx
const { isAuthenticated } = useAuth();

if (!isAuthenticated) {
  return <div>Please log in</div>;
}
```

## 🆕 New Features You Can Use

### 1. Phone Authentication with OTP

```tsx
import { authService } from "@/services/supabase";

// Send OTP
const { data, error } = await authService.signInWithPhone("+255712345678");

// Verify OTP
const { data, error } = await authService.verifyOTP("+255712345678", "123456");
```

### 2. Google Sign-In

```tsx
// Just one click in the modal!
// Or programmatically:
await authService.signInWithGoogle();
```

### 3. Apple Sign-In

```tsx
// Just one click in the modal!
// Or programmatically:
await authService.signInWithApple();
```

### 4. Session Management

```tsx
// Get current session
const { data } = await authService.getSession();

// Listen to auth events
authService.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN") {
    console.log("User signed in:", session?.user);
  } else if (event === "SIGNED_OUT") {
    console.log("User signed out");
  }
});
```

## 🔐 Data Migration

If you need to migrate existing users from localStorage to Supabase:

```tsx
// Example migration script
async function migrateUsers() {
  const oldUsers = JSON.parse(localStorage.getItem("registeredUsers") || "[]");

  for (const oldUser of oldUsers) {
    // Create user in Supabase
    // You'll need to set up a server-side migration
    // as direct user creation requires admin privileges
    console.log("Migrate user:", oldUser.phoneNumber);
  }
}
```

**Note:** User migration requires server-side code or Supabase admin API.

## 🧪 Testing Checklist

### Before Going Live

- [ ] Environment variables configured
- [ ] Supabase project created
- [ ] Phone authentication tested (Twilio configured)
- [ ] Google OAuth tested (credentials configured)
- [ ] Apple Sign-In tested (service ID configured)
- [ ] OAuth callback route added (`/auth/callback`)
- [ ] Sign in/out flow working
- [ ] Session persistence tested (refresh page)
- [ ] Protected routes tested
- [ ] Error handling tested
- [ ] User profile updates tested

## 🚀 Deployment Checklist

- [ ] Update environment variables in production
- [ ] Configure production redirect URLs in Supabase
- [ ] Update OAuth redirect URLs in Google/Apple
- [ ] Enable RLS (Row Level Security) on Supabase tables
- [ ] Set up monitoring and error tracking
- [ ] Test all auth flows in production
- [ ] Prepare user communication about new sign-in options

## 🐛 Common Issues

### "Supabase credentials are missing"

**Solution:** Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` file and restart dev server.

### Phone OTP not arriving

**Solution:**

1. Check Twilio credentials in Supabase dashboard
2. Verify Twilio account is active
3. Check phone number format (+255...)

### OAuth redirect not working

**Solution:**

1. Verify `/auth/callback` route exists
2. Check redirect URLs in OAuth provider settings
3. Ensure URLs match exactly (http vs https)

### Session not persisting

**Solution:**

1. Check browser localStorage is enabled
2. Verify session storage in Supabase settings
3. Check for CORS issues

## 📚 Resources

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Quick Start Guide](./SUPABASE_QUICK_START.md)
- [Detailed Setup Guide](./SUPABASE_AUTH_SETUP.md)
- [Integration Examples](./SUPABASE_INTEGRATION_EXAMPLES.tsx)

## 🤔 FAQ

**Q: Can I use both old and new auth simultaneously?**  
A: Yes! You can keep the old authentication and add Supabase as an option.

**Q: Do I need to migrate all users at once?**  
A: No, new users can use Supabase while existing users continue with the old system.

**Q: What happens to existing localStorage users?**  
A: They remain in localStorage. You can migrate them gradually or keep both systems.

**Q: Is Supabase free?**  
A: Yes, Supabase has a generous free tier (50,000 monthly active users).

**Q: Can I self-host Supabase?**  
A: Yes, Supabase is open-source and can be self-hosted.

## 💡 Recommendations

### For Development

✅ Start with phone authentication (simplest to test)  
✅ Test OAuth providers one at a time  
✅ Use Supabase dashboard to monitor auth events

### For Production

✅ Enable RLS on all database tables  
✅ Set up proper error monitoring  
✅ Configure rate limiting  
✅ Use production Twilio account (not trial)  
✅ Set up proper logging

## 🎯 Next Steps

1. ✅ **Completed:** Dependencies installed
2. **Now:** Configure your Supabase project
3. **Next:** Add environment variables
4. **Then:** Test authentication
5. **Finally:** Deploy to production

See [SUPABASE_QUICK_START.md](./SUPABASE_QUICK_START.md) for immediate next steps!
