# 🔐 Admin Security System - Quick Reference

## Overview

The OddsBora admin panel now features **enterprise-level security** with:

- ✅ Two-Factor Authentication (SMS OTP)
- ✅ Role-Based Access Control
- ✅ Super Admin User Management
- ✅ Session Management (24-hour timeout)
- ✅ Secure Login Flow

## Quick Start

### 1. Access Admin Panel

```
Click Shield icon (🛡️) in app header
OR
Navigate to: http://localhost:5174/admin/login
```

### 2. Login (2-Step Process)

**Step 1: Credentials**

- Username: `superadmin`
- Password: `Super@Admin123`
- Click "Continue to OTP"

**Step 2: OTP Verification**

- Check alert box for 6-digit OTP (demo mode)
- Enter OTP in the 6 input fields
- Click "Verify & Login"

### 3. Access Admin Panel

- Manage predictions
- Manage categories
- View messages
- **Super Admins Only**: Manage admin users

## User Roles

| Role            | Can Do                                   |
| --------------- | ---------------------------------------- |
| **Super Admin** | Everything + Create/Delete Admins        |
| **Admin**       | Manage predictions, categories, messages |

## Creating New Admins (Super Admin Only)

1. Login as super admin
2. Scroll to "User Management" section
3. Click "Create Admin" button
4. Fill in:
   - Username (min 4 chars, unique)
   - Password (8+ chars, strong)
   - Phone (+255XXXXXXXXX format)
   - Role (Admin or Super Admin)
5. Click "Create Admin"
6. New admin can now login!

## Password Requirements

- Minimum 8 characters
- At least 1 uppercase letter (A-Z)
- At least 1 lowercase letter (a-z)
- At least 1 number (0-9)
- At least 1 special character (@$!%\*?&)

Example: `MySecure@Pass123`

## Phone Number Format

Tanzania mobile numbers only:

- Format: `+255XXXXXXXXX`
- Must start with +255
- Followed by 7 or 6 (mobile prefix)
- Then 8 digits

Examples:

- ✅ `+255712345678`
- ✅ `+255654321098`
- ❌ `0712345678` (missing country code)
- ❌ `255712345678` (missing +)

## Key Files

- **Login**: `src/app/admin/AdminLogin.tsx`
- **Super Admin Panel**: `src/app/admin/SuperAdminPanel.tsx`
- **Protection**: `src/app/components/ProtectedAdminRoute.tsx`
- **Documentation**: `ADMIN_SECURITY_GUIDE.md`

## Security Features

### ✅ Implemented (Demo/Development)

- Two-factor authentication
- SMS OTP (simulated with alerts)
- Role-based access control
- Session timeout (24 hours)
- Password strength validation
- Phone number validation
- Logout functionality
- Protected routes

### ⚠️ Required for Production

- Real SMS gateway integration
- Backend authentication API
- Database for admin users
- Password hashing (bcrypt/argon2)
- HTTPS/SSL encryption
- Rate limiting on OTP
- Audit logging
- Account lockout
- IP whitelisting
- Security monitoring

## Quick Commands

### Check Current Admin Users

```javascript
// In browser console:
JSON.parse(localStorage.getItem("adminUsers") || "[]");
```

### Check Login Status

```javascript
// In browser console:
console.log({
  authenticated: localStorage.getItem("adminAuthenticated"),
  username: localStorage.getItem("adminUsername"),
  role: localStorage.getItem("adminRole"),
  loginTime: localStorage.getItem("adminLoginTime"),
});
```

### Force Logout

```javascript
// In browser console:
localStorage.removeItem("adminAuthenticated");
localStorage.removeItem("adminUsername");
localStorage.removeItem("adminRole");
localStorage.removeItem("adminLoginTime");
location.reload();
```

## Troubleshooting

### Can't Login - Wrong OTP

- OTP is shown in alert box (demo mode)
- Copy the 6-digit code exactly
- OTP is case-sensitive (numbers only)
- Click "Resend" if needed

### "Access Denied" in User Management

- Only Super Admins can access this section
- Regular Admins cannot create/delete users
- Login with super admin credentials

### Session Expired

- Sessions last 24 hours
- Logout and login again to refresh
- Session time tracked in localStorage

### Default Super Admin Not Working

- Check credentials match exactly:
  - Username: `superadmin` (no spaces, lowercase)
  - Password: `Super@Admin123` (case-sensitive)
- If still failing, check browser console for errors

## Demo Mode Notice

🚧 **This is a development/demo implementation**

Current OTP delivery:

- Shows in browser alert box
- NOT sent via real SMS

For production:

- Integrate SMS gateway (Twilio, Africa's Talking, etc.)
- Move auth logic to secure backend
- Use proper database for users
- Enable all production security features

## Support

For detailed documentation, see:
📖 **[ADMIN_SECURITY_GUIDE.md](./ADMIN_SECURITY_GUIDE.md)**

---

**Last Updated**: January 18, 2026
**Version**: 2.0 (Two-Factor Authentication + Super Admin)
