# Twilio SMS OTP Integration Guide

## Overview

This application now uses Twilio for sending SMS OTP (One-Time Password) codes for authentication. This guide will help you set up and configure Twilio integration.

## Features Integrated

✅ User Registration OTP (Auth Modal)
✅ Admin Login 2FA OTP (Admin Panel)
✅ Automatic fallback to demo mode when Twilio is not configured
✅ Support for both direct SMS and Twilio Verify API

## Prerequisites

1. A Twilio account (Sign up at https://www.twilio.com/try-twilio)
2. A verified phone number (required for trial accounts)
3. Twilio Account SID and Auth Token
4. A Twilio phone number capable of sending SMS

## Setup Instructions

### Step 1: Create a Twilio Account

1. Go to https://www.twilio.com/try-twilio
2. Sign up for a free account
3. Verify your email address
4. You'll receive $15 in trial credit

### Step 2: Get Your Credentials

1. Go to your Twilio Console: https://console.twilio.com/
2. Find your **Account SID** and **Auth Token** on the dashboard
3. Keep these credentials secure - never commit them to version control

### Step 3: Get a Twilio Phone Number

1. In the Twilio Console, go to Phone Numbers → Buy a Number
2. Select a number capable of SMS (Tanzania +255 recommended for local use)
3. Purchase the number (free with trial credits)
4. Copy the phone number (format: +1234567890)

### Step 4: (Optional) Set Up Twilio Verify

For production, it's recommended to use Twilio Verify API:

1. Go to https://console.twilio.com/us1/develop/verify/services
2. Click "Create new Service"
3. Give it a name (e.g., "OddsBora OTP")
4. Copy the Service SID

### Step 5: Configure Environment Variables

1. Create a `.env` file in the project root (copy from `.env.example`)
2. Add your Twilio credentials:

```env
# Required for basic SMS OTP
VITE_TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_TWILIO_AUTH_TOKEN=your_auth_token_here
VITE_TWILIO_PHONE_NUMBER=+1234567890

# Optional: For Twilio Verify API (recommended for production)
VITE_TWILIO_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

3. Save the file
4. Restart your development server

### Step 6: Test the Integration

#### Test User Registration:

1. Open the app and click the User icon in the header
2. Switch to "Register" tab
3. Enter a valid Tanzania phone number (e.g., +255712345678)
4. Fill in name, password, and confirm password
5. Click "Create Account"
6. Check your phone for the SMS OTP
7. Enter the OTP to complete registration

#### Test Admin Login:

1. Navigate to `/admin/login`
2. Enter username: `superadmin`
3. Enter password: `Super@Admin123`
4. Click "Continue to OTP"
5. Check the phone number +255712345678 for the SMS OTP
6. Enter the OTP to login

## Phone Number Format

The system accepts Tanzania phone numbers in these formats:

- `+255712345678` (International format - recommended)
- `0712345678` (Local format - automatically converted)
- `255712345678` (Without + - automatically converted)

Valid prefixes: `+2557` or `+2556` (Vodacom, Tigo, Airtel, Zantel)

## Demo Mode

If Twilio credentials are not configured, the system automatically runs in **demo mode**:

- OTP codes are generated but not sent via SMS
- OTP is displayed in an alert dialog for testing
- Console logs show the OTP
- Perfect for development and testing without SMS costs

## Twilio Trial Account Limitations

- **$15 free credit** (approximately 600 SMS messages to US, fewer to international)
- Can only send SMS to **verified phone numbers**
- SMS includes "Sent from a Twilio trial account" message
- To send to any number, upgrade to a paid account

### Verifying Phone Numbers (Trial Accounts Only)

1. Go to https://console.twilio.com/us1/develop/phone-numbers/manage/verified
2. Click "Add a new number"
3. Enter the phone number you want to verify
4. Choose verification method (SMS or Call)
5. Enter the verification code received
6. Number is now verified and can receive SMS from your trial account

## Cost Considerations

- **SMS to Tanzania**: ~$0.05 per message
- **SMS to USA**: ~$0.0075 per message
- **Twilio Verify API**: $0.05 per verification (includes SMS + validation)
- **Phone Number**: ~$1/month

## Upgrade to Production

When ready for production:

1. Upgrade your Twilio account: https://console.twilio.com/billing
2. Add payment method
3. Remove verified number restrictions
4. Consider using Twilio Verify API (handles OTP generation and validation)
5. Set up webhook endpoints for delivery status tracking
6. Enable 2FA on your Twilio account for security

## Using Twilio Verify API (Recommended for Production)

The codebase includes support for Twilio Verify API. To use it:

1. Create a Verify Service (see Step 4 above)
2. Add `VITE_TWILIO_SERVICE_SID` to your `.env` file
3. The system will automatically use Verify API when configured
4. Benefits:
   - Twilio handles OTP generation
   - Automatic expiration (10 minutes default)
   - Built-in rate limiting
   - Better security
   - Easier compliance

## Troubleshooting

### OTP Not Received

1. **Check phone number format**: Must be in E.164 format (+255...)
2. **Verify the number**: Trial accounts can only send to verified numbers
3. **Check Twilio logs**: https://console.twilio.com/us1/monitor/logs/sms
4. **Check credits**: Ensure your Twilio account has sufficient credits
5. **Check phone capabilities**: Number must support SMS

### "Failed to send OTP" Error

1. **Verify credentials**: Check Account SID and Auth Token in `.env`
2. **Check phone number**: Ensure Twilio phone number is correct and active
3. **Network issues**: Check internet connection
4. **Browser console**: Look for error messages with details

### OTP Verification Fails

1. **Check expiration**: OTP expires after 5 minutes (or 10 with Verify API)
2. **Verify correct code**: Ensure no typos in the 6-digit code
3. **Check console**: Look for validation errors

## Security Best Practices

1. **Never commit `.env` file** - Add to `.gitignore`
2. **Rotate credentials regularly** - Change Auth Token periodically
3. **Use Verify API in production** - More secure than manual OTP
4. **Enable 2FA on Twilio account** - Protect your Twilio console
5. **Monitor usage** - Set up alerts for unusual SMS volumes
6. **Rate limiting** - Implement request throttling to prevent abuse
7. **HTTPS only** - Never use credentials over unsecured connections

## API Documentation

- Twilio SMS API: https://www.twilio.com/docs/sms/api
- Twilio Verify API: https://www.twilio.com/docs/verify/api
- Node.js Helper Library: https://www.twilio.com/docs/libraries/node

## Support

- Twilio Support: https://support.twilio.com/
- Twilio Documentation: https://www.twilio.com/docs
- Twilio Console: https://console.twilio.com/

## Code Files Modified

- `/src/services/twilio-service.ts` - Main Twilio integration service
- `/src/app/components/auth-modal.tsx` - User registration OTP
- `/src/app/admin/AdminLogin.tsx` - Admin 2FA OTP
- `/.env.example` - Environment variable template

## Test Phone Numbers

For testing without SMS costs, you can use Twilio's test credentials:

- Test Account SID: Use your real credentials
- Test Phone Numbers: Must verify in console for trial accounts
- In production, consider using https://www.twilio.com/docs/iam/test-credentials
