# Twilio OTP Setup for Supabase Authentication

## Current Status

Your Twilio credentials should be configured in the `.env` file:

- Account SID: `YOUR_TWILIO_ACCOUNT_SID`
- Auth Token: `YOUR_TWILIO_AUTH_TOKEN`
- Phone Number: `YOUR_TWILIO_PHONE_NUMBER`

## ⚠️ Important: Configure Twilio in Supabase Dashboard

The app uses **Supabase Phone Authentication**, which means Twilio credentials must be configured in your Supabase dashboard, not just in the .env file.

## Step-by-Step Setup

### 1. Go to Supabase Dashboard

Visit: https://app.supabase.com/project/uusrvdzpusviexjqvlow/auth/providers

### 2. Enable Phone Provider

1. Click on **Authentication** in the left sidebar
2. Click on **Providers** tab
3. Find **Phone** provider
4. Toggle it to **Enabled**

### 3. Configure Twilio Settings

In the Phone provider settings, enter:

- **Twilio Account SID:** `YOUR_TWILIO_ACCOUNT_SID`
- **Twilio Auth Token:** `YOUR_TWILIO_AUTH_TOKEN`
- **Twilio Message Service SID:** (optional, leave blank if not using)
- **Twilio Sender Phone Number:** `YOUR_TWILIO_PHONE_NUMBER`

### 4. Configure SMS Template (Optional)

You can customize the OTP message template:

```
Your OddsBora verification code is: {{ .Token }}

This code expires in {{ .TokenExpiryDuration }}.
```

### 5. Save Settings

Click **Save** to apply the configuration.

## Testing the Setup

### 1. Verify Twilio Account

Before testing, ensure your Twilio account:

- ✅ Is verified and active
- ✅ Has sufficient credits
- ✅ Phone number can send to Tanzania (+255)
- ✅ Account is not in trial mode (or recipient is verified in trial)

### 2. Test in App

1. Open http://localhost:5173/
2. Click **Login/Register**
3. Enter phone number: `+255XXXXXXXXX` (Tanzania format)
4. Click **Continue with Phone**
5. Check your phone for OTP
6. Enter the 6-digit code

## Troubleshooting

### "Failed to send OTP"

**Cause:** Twilio credentials not configured in Supabase
**Solution:** Follow Step 3 above to add credentials to Supabase dashboard

### "Invalid phone number"

**Cause:** Phone number format incorrect
**Solution:** Use E.164 format: `+255712345678` (country code + number)

### "Message not received"

**Possible causes:**

1. **Trial Account Limitation:** Twilio trial accounts can only send to verified numbers
   - **Solution:** Verify the recipient phone in Twilio Console or upgrade account
2. **Insufficient Credits:** Check Twilio balance
   - **Solution:** Add credits to your Twilio account
3. **Geographic Permissions:** Twilio account may not have Tanzania SMS enabled
   - **Solution:** Go to Twilio Console > Messaging > Compliance > Geographic permissions

### "Error: Account SID or Auth Token is incorrect"

**Cause:** Credentials don't match Twilio account
**Solution:**

1. Go to https://console.twilio.com/
2. Copy **Account SID** and **Auth Token** from dashboard
3. Update in Supabase settings

## Twilio Trial Account Limitations

If you're using a **Twilio Trial Account**, you can only:

- ✅ Send to verified phone numbers
- ❌ Send to unverified numbers
- Limited credits (~$15 USD)

**To verify a phone number:**

1. Go to https://console.twilio.com/us1/develop/phone-numbers/manage/verified
2. Click **Add a new number**
3. Enter the phone number and verify via SMS/call
4. Now you can test OTP to this number

## Upgrading to Production

When ready for production:

1. Upgrade Twilio account (remove trial restrictions)
2. Enable geographic permissions for all target countries
3. Consider using Twilio Verify API for better rate limits
4. Set up proper error handling and logging

## Alternative: Direct Twilio Integration

If you prefer to handle OTP directly (not through Supabase):

- The app includes `twilio-service.ts` for direct integration
- Requires backend API to keep Auth Token secure
- More control but more complex setup

## Support Resources

- **Twilio Console:** https://console.twilio.com/
- **Supabase Phone Auth Docs:** https://supabase.com/docs/guides/auth/phone-login
- **Twilio SMS Docs:** https://www.twilio.com/docs/sms
- **Twilio Support:** https://support.twilio.com/
