# Authentication Flow Diagrams

## 📱 Phone Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    PHONE AUTHENTICATION FLOW                     │
└─────────────────────────────────────────────────────────────────┘

1. User Opens Auth Modal
   │
   ├─→ Enters phone number (+255712345678)
   │   │
   │   └─→ Clicks "Continue with Phone"
   │
2. Frontend → Supabase
   │
   ├─→ authService.signInWithPhone(phone)
   │   │
   │   └─→ Supabase validates phone number
   │
3. Supabase → Twilio
   │
   ├─→ Sends OTP request to Twilio
   │   │
   │   └─→ Twilio sends SMS with 6-digit code
   │
4. User Receives SMS
   │
   ├─→ "Your OddsBora verification code is: 123456"
   │   │
   │   └─→ User enters code in modal
   │
5. Frontend → Supabase
   │
   ├─→ authService.verifyOTP(phone, code)
   │   │
   │   └─→ Supabase verifies OTP
   │
6. Authentication Success
   │
   ├─→ Supabase returns JWT token
   │   │
   │   ├─→ Token stored in localStorage
   │   │
   │   └─→ User session created
   │
7. User Authenticated ✅
   │
   └─→ Redirect to app / Close modal
```

## 🌐 Google OAuth Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      GOOGLE OAUTH FLOW                           │
└─────────────────────────────────────────────────────────────────┘

1. User Opens Auth Modal
   │
   ├─→ Clicks "Continue with Google"
   │
2. Frontend → Supabase
   │
   ├─→ authService.signInWithGoogle()
   │   │
   │   └─→ Generates OAuth URL with state
   │
3. Browser Redirects
   │
   ├─→ Redirects to accounts.google.com
   │   │
   │   └─→ User sees Google sign-in page
   │
4. User Authenticates with Google
   │
   ├─→ Enters Google credentials
   │   │
   │   ├─→ Or selects existing account
   │   │
   │   └─→ Grants permissions to app
   │
5. Google → Supabase
   │
   ├─→ Redirects to: your-project.supabase.co/auth/v1/callback
   │   │
   │   ├─→ Includes authorization code
   │   │
   │   └─→ Supabase exchanges code for tokens
   │
6. Supabase → Your App
   │
   ├─→ Redirects to: yourapp.com/auth/callback
   │   │
   │   ├─→ Includes session token in URL hash
   │   │
   │   └─→ AuthCallback component processes token
   │
7. Authentication Success
   │
   ├─→ Session created automatically
   │   │
   │   ├─→ User data populated (email, name, photo)
   │   │
   │   └─→ Token stored in localStorage
   │
8. User Authenticated ✅
   │
   └─→ Redirect to home page
```

## 🍎 Apple Sign-In Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      APPLE SIGN-IN FLOW                          │
└─────────────────────────────────────────────────────────────────┘

1. User Opens Auth Modal
   │
   ├─→ Clicks "Continue with Apple"
   │
2. Frontend → Supabase
   │
   ├─→ authService.signInWithApple()
   │   │
   │   └─→ Generates OAuth URL with state
   │
3. Browser Redirects
   │
   ├─→ Redirects to appleid.apple.com
   │   │
   │   └─→ User sees Apple sign-in page
   │
4. User Authenticates with Apple
   │
   ├─→ Enters Apple ID credentials
   │   │
   │   ├─→ Or uses Face ID / Touch ID
   │   │
   │   ├─→ Optional: Provides/hides email
   │   │
   │   └─→ Grants permissions to app
   │
5. Apple → Supabase
   │
   ├─→ Redirects to: your-project.supabase.co/auth/v1/callback
   │   │
   │   ├─→ Includes authorization code
   │   │
   │   └─→ Supabase exchanges code for tokens
   │
6. Supabase → Your App
   │
   ├─→ Redirects to: yourapp.com/auth/callback
   │   │
   │   ├─→ Includes session token in URL hash
   │   │
   │   └─→ AuthCallback component processes token
   │
7. Authentication Success
   │
   ├─→ Session created automatically
   │   │
   │   ├─→ User data populated (email, name)
   │   │
   │   └─→ Token stored in localStorage
   │
8. User Authenticated ✅
   │
   └─→ Redirect to home page
```

## 🔄 Session Management Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    SESSION MANAGEMENT FLOW                       │
└─────────────────────────────────────────────────────────────────┘

App Loads
   │
   ├─→ useAuth() hook initializes
   │   │
   │   └─→ Checks localStorage for session
   │
Session Found?
   │
   ├─→ YES: Session exists
   │   │
   │   ├─→ Check if token is expired
   │   │   │
   │   │   ├─→ Valid: Load user data
   │   │   │
   │   │   └─→ Expired: Refresh token
   │   │       │
   │   │       ├─→ Success: Continue
   │   │       │
   │   │       └─→ Failed: Sign out
   │   │
   │   └─→ User authenticated ✅
   │
   └─→ NO: No session
       │
       └─→ User not authenticated ❌

During Session
   │
   ├─→ Token auto-refresh (every 50 minutes)
   │   │
   │   └─→ Supabase handles automatically
   │
   ├─→ Listen for auth state changes
   │   │
   │   ├─→ SIGNED_IN: Update user state
   │   │
   │   ├─→ SIGNED_OUT: Clear user state
   │   │
   │   └─→ TOKEN_REFRESHED: Update token
   │
   └─→ Cross-tab synchronization
       │
       └─→ Sign out in one tab → All tabs sign out
```

## 🚪 Sign Out Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         SIGN OUT FLOW                            │
└─────────────────────────────────────────────────────────────────┘

User Clicks Sign Out
   │
   ├─→ Frontend calls signOut()
   │   │
   │   └─→ authService.signOut()
   │
Supabase Processing
   │
   ├─→ Invalidates JWT token on server
   │   │
   │   ├─→ Token added to revocation list
   │   │
   │   └─→ Session marked as ended
   │
Frontend Cleanup
   │
   ├─→ Clear localStorage session
   │   │
   │   ├─→ Remove token
   │   │
   │   └─→ Remove user data
   │
State Update
   │
   ├─→ useAuth() hook updates
   │   │
   │   ├─→ user = null
   │   │
   │   └─→ isAuthenticated = false
   │
Auth Event Fired
   │
   ├─→ onAuthStateChange('SIGNED_OUT')
   │   │
   │   └─→ All listeners notified
   │
Cross-Tab Sync
   │
   ├─→ localStorage event fired
   │   │
   │   └─→ Other tabs detect change
   │       │
   │       └─→ Other tabs sign out too
   │
Sign Out Complete ✅
   │
   └─→ Redirect to home / Show login
```

## 🔐 Security Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         SECURITY FLOW                            │
└─────────────────────────────────────────────────────────────────┘

Every API Request
   │
   ├─→ Check if authenticated
   │   │
   │   ├─→ Get JWT from localStorage
   │   │   │
   │   │   └─→ Add to Authorization header
   │   │
   │   └─→ Supabase validates JWT
   │       │
   │       ├─→ Valid: Process request ✅
   │       │
   │       └─→ Invalid: Return 401 ❌
   │           │
   │           └─→ Frontend signs out user
   │
Token Validation
   │
   ├─→ Check signature (prevents tampering)
   │
   ├─→ Check expiration (1 hour default)
   │
   ├─→ Check issuer (Supabase)
   │
   └─→ Check audience (your project)

Rate Limiting (Supabase)
   │
   ├─→ Track requests per IP
   │
   ├─→ Track auth attempts per phone
   │
   └─→ Block suspicious activity

Phone Validation
   │
   ├─→ Check E.164 format
   │
   ├─→ Verify country code
   │
   └─→ Validate against Twilio

OAuth Security
   │
   ├─→ State parameter (CSRF protection)
   │
   ├─→ PKCE (code challenge)
   │
   └─→ Nonce (replay protection)
```

## 📊 Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                          DATA FLOW                               │
└─────────────────────────────────────────────────────────────────┘

User Data Storage:

Supabase Database
   ├─→ auth.users (system table)
   │   ├─→ id (UUID)
   │   ├─→ phone
   │   ├─→ email
   │   ├─→ encrypted_password
   │   ├─→ email_confirmed_at
   │   ├─→ phone_confirmed_at
   │   └─→ user_metadata (JSON)
   │
   └─→ public.profiles (your table - optional)
       ├─→ id (FK to auth.users)
       ├─→ full_name
       ├─→ avatar_url
       ├─→ created_at
       └─→ updated_at

Frontend Storage:

localStorage
   ├─→ "sb-<project>-auth-token" (JWT)
   │   ├─→ access_token
   │   ├─→ refresh_token
   │   ├─→ expires_at
   │   └─→ user (minimal data)
   │
   └─→ Automatically managed by Supabase

User Object Available to Your App:
   ├─→ id
   ├─→ phone
   ├─→ email
   ├─→ user_metadata
   │   ├─→ full_name
   │   ├─→ avatar_url
   │   └─→ custom fields
   └─→ app_metadata (read-only)
```

## 🎯 Complete Integration Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                  COMPLETE INTEGRATION FLOW                       │
└─────────────────────────────────────────────────────────────────┘

Setup Phase:
   1. Create Supabase project
   2. Configure auth providers (Phone, Google, Apple)
   3. Add environment variables
   4. Add AuthCallback route

Development Phase:
   5. Import components/hooks
   6. Add AuthModalSupabase to app
   7. Use useAuth() for state
   8. Protect routes/content

Testing Phase:
   9. Test phone authentication
   10. Test Google OAuth
   11. Test Apple Sign-In
   12. Test session persistence
   13. Test sign out

Production Phase:
   14. Update production env vars
   15. Configure production redirect URLs
   16. Enable RLS on database
   17. Set up monitoring
   18. Deploy!

Complete! 🎉
```

---

## 🎨 UI Component States

### AuthModalSupabase States

```
Initial State (Phone Entry)
   ├─→ Phone input field
   ├─→ "Continue with Phone" button
   ├─→ Divider line
   ├─→ "Continue with Google" button
   └─→ "Continue with Apple" button

OTP Verification State
   ├─→ 6-digit OTP input (large, centered)
   ├─→ "Verify & Continue" button
   └─→ "← Change phone number" link

Success State
   ├─→ Green checkmark icon
   ├─→ "Authentication Successful!" message
   └─→ Auto-closes after 2 seconds

Error State
   ├─→ Red alert box
   ├─→ Error icon
   ├─→ Error message
   └─→ Form remains interactive

Loading State
   ├─→ Disabled inputs
   ├─→ Button shows "Sending Code..." or "Verifying..."
   └─→ Spinner on button
```

---

These flows show exactly how authentication works in your app. Reference them when implementing or troubleshooting!
