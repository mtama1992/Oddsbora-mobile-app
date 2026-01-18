# Admin Panel Security Guide

## 🔒 Enhanced Security Features

### Two-Factor Authentication (2FA) with SMS OTP

The OddsBora admin panel now features **enterprise-grade security** with SMS OTP verification:

#### Multi-Step Authentication Process:

**Step 1: Credentials Verification**

- Secure username/password authentication
- Password visibility toggle
- Strong password requirements
- Real-time validation

**Step 2: SMS OTP Verification**

- 6-digit one-time password sent via SMS
- Auto-focus OTP input fields
- OTP resend functionality
- 5-minute OTP validity
- Automatic verification on completion

### Super Admin Capabilities

**Role-Based Access Control (RBAC):**

- **Super Admin**: Full system access + user management
- **Admin**: Manage predictions, categories, messages

**Super Admin Features:**

1. Create new admin users
2. Assign roles (Admin or Super Admin)
3. Delete admin accounts (except default super admin)
4. View all admin users and their details
5. Track user creation history

### Authentication System

1. **Login Page** - `/admin/login`
   - Two-step authentication (credentials + OTP)
   - SMS OTP verification
   - Password visibility toggle
   - Loading states during authentication
   - Error handling and feedback
   - Responsive design for mobile and desktop

2. **Protected Routes**
   - Admin panel accessible only after full 2FA
   - Automatic redirect to login if not authenticated
   - Session management with automatic expiration

3. **Session Security**
   - 24-hour session timeout
   - Automatic logout on session expiration
   - Session data stored in localStorage
   - Login timestamp tracking
   - Role-based access verification

## 🎯 Access Points

### For Users (Main App)

- **URL**: `http://localhost:5174/`
- **Access**: Public, no login required
- **Features**: View predictions, place tips, chat with admin

### For Administrators (Admin Panel)

- **Login URL**: `http://localhost:5174/admin/login`
- **Panel URL**: `http://localhost:5174/admin` (requires authentication)
- **Access**: Restricted, requires valid credentials + OTP
- **Features**:
  - Manage predictions, categories, and view messages (All Admins)
  - Create/delete admin users (Super Admins only)

## 🔐 Default Credentials

### Super Admin (Default)

```
Username: superadmin
Password: Super@Admin123
Phone: +255712345678
Role: Super Admin
```

⚠️ **IMPORTANT**: Change these credentials immediately after first login!

## 🛡️ Security Best Practices

### Password Requirements

**For Admin Users:**

- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character (@$!%\*?&)

Example: `MySecure@Pass123`

### Phone Number Format

**Tanzania Format:**

- Must start with +255
- Followed by 7 or 6 (mobile prefixes)
- Then 8 digits
- Example: `+255712345678` or `+255654321098`

### Creating New Admin Users

**Super Admin Instructions:**

1. Login with super admin credentials
2. Scroll to "User Management" section
3. Click "Create Admin" button
4. Fill in all required fields:
   - Username (minimum 4 characters, unique)
   - Password (must meet security requirements)
   - Phone number (Tanzania format for OTP)
   - Role (Admin or Super Admin)
5. Click "Create Admin"
6. New admin can now login with their credentials

### For Production Deployment

1. **Change Default Credentials**
   - Immediately change super admin password
   - Use strong, unique passwords
   - Consider using a password manager

2. **Implement Real SMS Gateway**
   - Current implementation simulates SMS (shows OTP in alert)
   - Integrate with real SMS providers:
     - Twilio
     - Africa's Talking
     - Nexmo/Vonage
     - AWS SNS

   ```typescript
   // Example SMS integration:
   const sendOTP = async (phone: string, otp: string) => {
     await fetch("YOUR_SMS_API_ENDPOINT", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
         to: phone,
         message: `Your OddsBora OTP: ${otp}`,
       }),
     });
   };
   ```

3. **Backend Authentication**
   - Move authentication logic to secure backend
   - Use JWT tokens or secure session cookies
   - Implement proper password hashing (bcrypt, argon2)
   - Store admin users in secure database (PostgreSQL, MongoDB)

4. **Add Additional Security Layers**

   ```typescript
   // Recommended security features:
   - Rate limiting on OTP generation (prevent brute force)
   - OTP expiration (5 minutes default)
   - Maximum OTP attempts (3-5 attempts)
   - Account lockout after failed attempts
   - IP whitelisting for admin access
   - Audit logging of all admin actions
   - HTTPS enforcement
   - CSRF protection
   - XSS prevention
   - Session encryption
   ```

5. **Database Integration**
   - Store admin credentials in a secure database
   - Use proper password hashing algorithms
   - Implement role-based access control (RBAC)
   - Track login attempts and suspicious activity
   - Log all user management actions

6. **Environment Configuration**
   ```bash
   # Create .env file with:
   VITE_SMS_API_KEY=your_sms_api_key
   VITE_SMS_API_URL=your_sms_gateway_url
   VITE_SESSION_TIMEOUT=86400000  # 24 hours in ms
   VITE_OTP_EXPIRY=300000  # 5 minutes in ms
   VITE_API_BASE_URL=your_backend_url
   ```

## 📱 Responsive Design

The admin login and panel are fully responsive:

### Mobile (< 640px)

- Compact layout with optimized touch targets
- Stacked form elements
- Full-width buttons
- Simplified header with essential info only

### Tablet (640px - 1024px)

- Balanced layout with adequate spacing
- Side-by-side elements where appropriate
- Enhanced readability

### Desktop (> 1024px)

- Maximum width container (7xl)
- Multi-column layouts
- Full feature visibility
- Enhanced visual hierarchy

## 🚀 How It Works

### 1. User Clicks Admin Icon

```
User clicks Shield icon in header
  ↓
System checks if authenticated
  ↓
If YES → Navigate to /admin
If NO → Navigate to /admin/login
```

### 2. Two-Factor Authentication Process

```
STEP 1: CREDENTIALS
User enters username & password
  ↓
Click "Continue to OTP"
  ↓
System validates credentials against adminUsers
  ↓
If VALID:
  - Generate 6-digit OTP
  - Send OTP via SMS to registered phone
  - Display OTP (demo mode shows alert)
  - Move to Step 2

If INVALID:
  - Show error message
  - Allow retry

STEP 2: OTP VERIFICATION
User receives SMS with OTP code
  ↓
Enter 6-digit OTP in input fields
  ↓
System validates OTP matches generated code
  ↓
If VALID:
  - Store authentication flag
  - Store login timestamp
  - Store username and role
  - Redirect to /admin panel

If INVALID:
  - Show error message
  - Allow resend OTP
  - Allow retry (clear OTP fields)
```

### 3. Super Admin Creates New Admin

```
Super Admin logs in successfully
  ↓
Navigate to "User Management" section
  ↓
Click "Create Admin" button
  ↓
Fill in form:
  - Username (unique, 4+ chars)
  - Password (strong, validated)
  - Phone number (Tanzania format)
  - Role (Admin or Super Admin)
  ↓
Click "Create Admin"
  ↓
System validates:
  - Username uniqueness
  - Password strength
  - Phone format
  ↓
If VALID:
  - Store new admin in localStorage
  - Display success message
  - New admin can now login

If INVALID:
  - Show specific error
  - Allow corrections
```

### 4. Protected Route Check

```
User tries to access /admin
  ↓
ProtectedAdminRoute checks:
  - Is authenticated flag present?
  - Is session still valid (< 24 hours)?
  ↓
If YES → Show admin panel
If NO → Redirect to /admin/login
```

### 5. Role-Based Access

```
User accesses User Management section
  ↓
System checks adminRole from localStorage
  ↓
If role === 'super-admin':
  - Show full Super Admin Panel
  - Allow creating admins
  - Allow deleting admins

If role === 'admin':
  - Show "Access Denied" message
  - Cannot manage users
```

### 6. Session Management

```
Every page load:
  - Check authentication status
  - Verify login timestamp
  - Calculate hours since login
  - If > 24 hours → Clear auth and redirect
  - Check user role for feature access
```

### 7. Logout Process

```
User clicks Logout button
  ↓
System:
  - Removes authentication flag
  - Removes login timestamp
  - Removes username and role
  - Redirects to /admin/login
```

## 🔧 Implementation Files

### New Files Created

1. **`src/app/admin/AdminLogin.tsx`** ⭐ UPDATED
   - Two-step authentication (credentials + OTP)
   - 6-digit OTP input with auto-focus
   - SMS OTP simulation (shows alert in demo)
   - Resend OTP functionality
   - Multi-user support from localStorage
   - Step indicator UI
   - Error handling
   - Responsive design

2. **`src/app/admin/SuperAdminPanel.tsx`** ⭐ NEW
   - Super admin user management interface
   - Create new admin users form
   - Password strength validation
   - Phone number format validation
   - Admin users list with roles
   - Delete admin functionality
   - Role-based access control
   - Responsive table layout

3. **`src/app/components/ProtectedAdminRoute.tsx`**
   - Route protection logic
   - Session validation
   - Automatic redirects
   - Role verification

### Modified Files

1. **`src/main.tsx`**
   - Added `/admin/login` route
   - Protected `/admin` route with ProtectedAdminRoute
   - Imported necessary components

2. **`src/app/admin/AdminPageStandalone.tsx`**
   - Added logout button
   - Enhanced header with security icon
   - Improved responsive design
   - Session termination on logout

3. **`src/app/admin/AdminPage.tsx`** ⭐ UPDATED
   - Added User Management section
   - Integrated SuperAdminPanel component
   - New "users" tab for role management

4. **`src/app/components/header.tsx`**
   - Updated admin button to check authentication
   - Conditional navigation (login vs admin)

## 📊 Admin User Management

### Default Users

**Super Admin (System):**

- Username: `superadmin`
- Password: `Super@Admin123`
- Phone: `+255712345678`
- Role: Super Admin
- Created: System initialization

### User Roles

| Role            | Permissions                                                                                                                            |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Super Admin** | • Manage predictions<br>• Manage categories<br>• View messages<br>• Create admin users<br>• Delete admin users<br>• Full system access |
| **Admin**       | • Manage predictions<br>• Manage categories<br>• View messages<br>• No user management                                                 |

### Creating Additional Admins

1. Login as super admin
2. Navigate to "User Management" section
3. Click "Create Admin"
4. Fill in required information
5. Assign appropriate role
6. New admin receives credentials
7. They can login with username + password + OTP

## 📊 Authentication Flow Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                     USER STARTS HERE                              │
└─────────────────────────┬────────────────────────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │  Main App (/)          │
              │  - Public Access       │
              └───────────┬────────────┘
                          │
                          │ Clicks Shield Icon
                          ▼
              ┌───────────────────────┐
              │ Check Authentication  │
              │ localStorage check    │
              └───────────┬───────────┘
                          │
          ┌───────────────┴───────────────┐
          │                               │
          ▼                               ▼
     Authenticated                 Not Authenticated
          │                               │
          │                               ▼
          │              ┌────────────────────────────────┐
          │              │  /admin/login (STEP 1)         │
          │              │  - Enter Username & Password   │
          │              │  - Validate Credentials        │
          │              └────────────┬───────────────────┘
          │                           │
          │                           │ Success
          │                           ▼
          │              ┌────────────────────────────────┐
          │              │  Generate & Send OTP           │
          │              │  - Create 6-digit code         │
          │              │  - Send via SMS                │
          │              │  - Display in alert (demo)     │
          │              └────────────┬───────────────────┘
          │                           │
          │                           ▼
          │              ┌────────────────────────────────┐
          │              │  /admin/login (STEP 2)         │
          │              │  - Enter 6-digit OTP           │
          │              │  - Verify OTP matches          │
          │              └────────────┬───────────────────┘
          │                           │
          │                           │ OTP Valid
          │                           ▼
          │              ┌────────────────────────────────┐
          │              │  Store Auth Data               │
          │              │  - Set authenticated flag      │
          │              │  - Set timestamp               │
          │              │  - Set username & role         │
          │              └────────────┬───────────────────┘
          │                           │
          └──────────────┬────────────┘
                         │
                         ▼
          ┌────────────────────────────────┐
          │  ProtectedAdminRoute           │
          │  - Verify session              │
          │  - Check expiration            │
          │  - Validate role               │
          └────────────┬───────────────────┘
                       │
                       ▼
          ┌────────────────────────────────┐
          │  /admin Panel                  │
          │  - Manage Predictions          │
          │  - Manage Categories           │
          │  - View Messages               │
          │  ┌──────────────────────────┐  │
          │  │ IF SUPER ADMIN:          │  │
          │  │ - User Management        │  │
          │  │ - Create Admins          │  │
          │  │ - Delete Admins          │  │
          │  └──────────────────────────┘  │
          │  - Logout Available            │
          └────────────────────────────────┘
                       │
                       │ Logout
                       ▼
          ┌────────────────────────────────┐
          │  Clear Session & Redirect      │
          │  - Remove auth flag            │
          │  - Remove timestamp            │
          │  - Remove user data            │
          │  - Back to /admin/login        │
          └────────────────────────────────┘
```

## ⚠️ Security Warnings

### Current Implementation (Development Only)

**VULNERABILITIES:**

1. ❌ Admin users stored in localStorage (can be manipulated)
2. ❌ OTP shown in alert box (not real SMS)
3. ❌ No encryption of sensitive data
4. ❌ Frontend-only validation
5. ❌ No rate limiting on OTP attempts
6. ❌ No audit trail of admin actions
7. ❌ No brute force protection
8. ❌ Session stored in localStorage (insecure)

**DO NOT USE IN PRODUCTION WITHOUT:**

1. ✅ Backend authentication service with secure API
2. ✅ Real SMS gateway integration (Twilio, Africa's Talking)
3. ✅ Secure password hashing (bcrypt minimum cost 12)
4. ✅ Database for user management (PostgreSQL recommended)
5. ✅ HTTPS/TLS encryption (SSL certificates)
6. ✅ JWT tokens with secure session management
7. ✅ Rate limiting (max 3 OTP attempts per 5 minutes)
8. ✅ OTP expiration (5 minutes maximum)
9. ✅ Security monitoring and alerting
10. ✅ CSRF protection tokens
11. ✅ XSS prevention (Content Security Policy)
12. ✅ Input sanitization and validation
13. ✅ Audit logging of all admin actions
14. ✅ IP whitelisting for admin access
15. ✅ Account lockout after failed attempts

## 🧪 Testing the Security

### Test Two-Factor Authentication

```bash
1. Navigate to http://localhost:5174/admin
   - Should redirect to /admin/login

2. Enter wrong credentials (Step 1)
   - Username: wronguser
   - Password: wrongpass
   - Should show error: "Invalid username or password"

3. Enter correct credentials (Step 1)
   - Username: superadmin
   - Password: Super@Admin123
   - Should generate OTP and show alert
   - Should move to Step 2 (OTP verification)

4. Enter wrong OTP (Step 2)
   - Enter: 000000
   - Should show error: "Invalid OTP"
   - Should clear OTP fields

5. Click "Resend" OTP
   - Should generate new OTP
   - Should show new alert with code

6. Enter correct OTP (Step 2)
   - Copy OTP from alert
   - Paste in OTP fields
   - Should login and redirect to /admin

7. Check session persistence
   - Refresh page
   - Should remain logged in

8. Click logout
   - Should clear session
   - Should redirect to /admin/login

9. Try to access /admin directly after logout
   - Should redirect to /admin/login
```

### Test Super Admin Functions

```bash
1. Login as superadmin

2. Navigate to "User Management" section
   - Should see SuperAdminPanel
   - Should see "Create Admin" button
   - Should see list of existing admins

3. Try to create admin with weak password
   - Username: testadmin
   - Password: weak
   - Should show validation error

4. Create admin with proper credentials
   - Username: testadmin
   - Password: Test@Admin123
   - Phone: +255712345679
   - Role: Admin
   - Should create successfully

5. Verify new admin can login
   - Logout as superadmin
   - Login as testadmin with OTP
   - Should succeed

6. Try to access User Management as regular admin
   - Should show "Access Denied" message

7. Login back as superadmin

8. Delete the test admin
   - Click trash icon on testadmin row
   - Confirm deletion
   - Should remove from list

9. Try to delete superadmin
   - Click trash icon on superadmin
   - Should show error: "Cannot delete default super admin"
```

## 📞 Support & Maintenance

For production deployment:

1. Consult with security experts
2. Conduct penetration testing
3. Implement comprehensive logging
4. Set up monitoring and alerts
5. Regular security audits
6. Keep dependencies updated
7. Follow OWASP security guidelines

---

**Remember**: This is a development implementation. Professional security implementation requires backend infrastructure, proper encryption, and security best practices!
