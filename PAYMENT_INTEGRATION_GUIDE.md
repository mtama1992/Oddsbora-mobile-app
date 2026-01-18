# Payment Gateway Integration Guide

## Overview

This guide provides instructions for integrating third-party mobile money payment providers into the OddsBora application. The payment gateway service is designed to support M-Pesa, Tigo Pesa, Airtel Money, and HaloPesa.

## Architecture

The payment integration follows a modular architecture:

```
┌─────────────────┐
│   Payment UI    │  (payment-modal.tsx)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Payment Gateway │  (payment-gateway.ts)
│    Service      │
└────────┬────────┘
         │
         ├──────► M-Pesa API
         ├──────► Tigo Pesa API
         ├──────► Airtel Money API
         └──────► HaloPesa API
```

## Supported Payment Providers

### 1. M-Pesa (Vodacom/Safaricom)

**API Documentation:** https://developer.safaricom.co.ke/docs

**Integration Type:** STK Push (SIM Toolkit Push)

**Required Credentials:**

- API Key
- API Secret
- Business Short Code
- Passkey
- Callback URL

**Key Features:**

- Real-time payment prompts
- Automatic PIN entry on customer phone
- Instant payment confirmation

**Implementation Steps:**

1. **Register for M-Pesa API Access**
   - Visit Safaricom Developer Portal
   - Create an account and register your application
   - Obtain sandbox credentials for testing
   - Apply for production credentials

2. **Configure Credentials**

   ```typescript
   // In payment-gateway.ts
   mpesa: {
     apiKey: 'YOUR_MPESA_API_KEY',
     apiSecret: 'YOUR_MPESA_API_SECRET',
     shortCode: 'YOUR_SHORTCODE',
     passkey: 'YOUR_PASSKEY',
     baseUrl: 'https://api.safaricom.co.ke', // Production
   }
   ```

3. **Implement Authentication**

   ```typescript
   async getMPesaAccessToken(): Promise<string> {
     const auth = Buffer.from(
       `${PAYMENT_CONFIG.mpesa.apiKey}:${PAYMENT_CONFIG.mpesa.apiSecret}`
     ).toString('base64');

     const response = await fetch(
       `${PAYMENT_CONFIG.mpesa.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
       {
         headers: {
           'Authorization': `Basic ${auth}`,
         },
       }
     );

     const data = await response.json();
     return data.access_token;
   }
   ```

4. **Update STK Push Implementation**
   - Replace mock implementation in `initiateMPesaPayment()`
   - Uncomment the actual API call code
   - Test with sandbox credentials
   - Move to production after testing

5. **Setup Webhook Endpoint**
   - Create backend endpoint: `/api/payments/mpesa/callback`
   - Implement webhook signature verification
   - Update transaction status based on callback

---

### 2. Tigo Pesa

**API Documentation:** Contact Tigo Tanzania Business Support

**Integration Type:** Mobile Push Payment

**Required Credentials:**

- API Key
- Merchant Code
- Secret Key
- Callback URL

**Implementation Steps:**

1. **Register as Tigo Pesa Merchant**
   - Contact: business@tigo.co.tz
   - Submit business registration documents
   - Receive merchant code and API credentials

2. **Configure Credentials**

   ```typescript
   tigopesa: {
     apiKey: 'YOUR_TIGOPESA_API_KEY',
     merchantCode: 'YOUR_MERCHANT_CODE',
     secretKey: 'YOUR_SECRET_KEY',
     baseUrl: 'https://api.tigopesa.co.tz',
   }
   ```

3. **Implement Payment Initiation**
   - Update `initiateTigoPesaPayment()` method
   - Follow Tigo Pesa API specifications
   - Implement proper error handling

4. **Handle Callbacks**
   - Setup webhook: `/api/payments/tigopesa/callback`
   - Verify callback authenticity
   - Update transaction status

---

### 3. Airtel Money

**API Documentation:** https://developers.airtel.africa

**Integration Type:** Push Payment

**Required Credentials:**

- Client ID
- Client Secret
- Merchant ID
- API Key
- Callback URL

**Implementation Steps:**

1. **Register on Airtel Developer Portal**
   - Visit: https://developers.airtel.africa
   - Create developer account
   - Register application
   - Obtain API credentials

2. **Configure Credentials**

   ```typescript
   airtelmoney: {
     clientId: 'YOUR_CLIENT_ID',
     clientSecret: 'YOUR_CLIENT_SECRET',
     merchantId: 'YOUR_MERCHANT_ID',
     apiKey: 'YOUR_API_KEY',
     baseUrl: 'https://openapi.airtel.africa',
   }
   ```

3. **Implement OAuth Authentication**

   ```typescript
   async getAirtelAccessToken(): Promise<string> {
     const response = await fetch(
       `${PAYMENT_CONFIG.airtelmoney.baseUrl}/auth/oauth2/token`,
       {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
         },
         body: JSON.stringify({
           client_id: PAYMENT_CONFIG.airtelmoney.clientId,
           client_secret: PAYMENT_CONFIG.airtelmoney.clientSecret,
           grant_type: 'client_credentials',
         }),
       }
     );

     const data = await response.json();
     return data.access_token;
   }
   ```

4. **Update Payment Method**
   - Implement `initiateAirtelMoneyPayment()`
   - Use Airtel Money Collection API
   - Handle response and errors

---

### 4. HaloPesa

**API Documentation:** Contact Halotel Tanzania

**Integration Type:** Mobile Payment

**Required Credentials:**

- API Key
- Merchant Code
- Callback URL

**Implementation Steps:**

1. **Contact HaloPesa**
   - Email: business@halotel.co.tz
   - Register as merchant
   - Obtain API documentation and credentials

2. **Configure Credentials**

   ```typescript
   halopesa: {
     apiKey: 'YOUR_HALOPESA_API_KEY',
     merchantCode: 'YOUR_MERCHANT_CODE',
     baseUrl: 'https://api.halopesa.co.tz',
   }
   ```

3. **Implement Payment Method**
   - Update `initiateHaloPesaPayment()`
   - Follow HaloPesa API specifications

---

## General Integration Steps

### 1. Environment Setup

Create a `.env` file in your project root:

```env
# M-Pesa Credentials
MPESA_API_KEY=your_mpesa_api_key
MPESA_API_SECRET=your_mpesa_api_secret
MPESA_SHORT_CODE=your_shortcode
MPESA_PASSKEY=your_passkey
MPESA_BASE_URL=https://sandbox.safaricom.co.ke

# Tigo Pesa Credentials
TIGOPESA_API_KEY=your_tigopesa_api_key
TIGOPESA_MERCHANT_CODE=your_merchant_code
TIGOPESA_BASE_URL=https://api.tigopesa.co.tz

# Airtel Money Credentials
AIRTEL_CLIENT_ID=your_client_id
AIRTEL_CLIENT_SECRET=your_client_secret
AIRTEL_MERCHANT_ID=your_merchant_id
AIRTEL_API_KEY=your_api_key
AIRTEL_BASE_URL=https://openapi.airtel.africa

# HaloPesa Credentials
HALOPESA_API_KEY=your_halopesa_api_key
HALOPESA_MERCHANT_CODE=your_merchant_code
HALOPESA_BASE_URL=https://api.halopesa.co.tz

# Application Settings
PAYMENT_CALLBACK_URL=https://yourdomain.com/api/payments/callback
NODE_ENV=development
```

### 2. Backend Webhook Setup

Create webhook endpoints to receive payment callbacks:

```typescript
// Example Express.js endpoint
app.post("/api/payments/mpesa/callback", async (req, res) => {
  try {
    const payload = req.body;

    // Verify signature
    const isValid = verifyMPesaSignature(payload, req.headers["x-signature"]);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid signature" });
    }

    // Process callback
    await paymentGateway.handleWebhookCallback({
      provider: "mpesa",
      transactionId: payload.TransactionID,
      providerTransactionId: payload.MpesaReceiptNumber,
      status: payload.ResultCode === 0 ? "completed" : "failed",
      amount: payload.Amount,
      phoneNumber: payload.PhoneNumber,
      timestamp: new Date().toISOString(),
    });

    res.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (error) {
    console.error("Webhook error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
```

### 3. Security Best Practices

1. **Webhook Signature Verification**

   ```typescript
   function verifyWebhookSignature(payload: any, signature: string): boolean {
     const crypto = require("crypto");
     const secret = process.env.WEBHOOK_SECRET;
     const hash = crypto
       .createHmac("sha256", secret)
       .update(JSON.stringify(payload))
       .digest("hex");
     return hash === signature;
   }
   ```

2. **Encrypt Sensitive Data**
   - Never expose API keys in frontend code
   - Use environment variables
   - Implement server-side payment processing

3. **Validate Phone Numbers**
   - Ensure correct format (E.164)
   - Validate carrier compatibility
   - Check for valid Tanzania numbers

4. **Transaction Timeout**
   - Set appropriate timeouts (usually 2-3 minutes)
   - Handle timeout gracefully
   - Allow users to retry

### 4. Testing

**Sandbox Testing:**

1. Use provider sandbox/test environments
2. Test all payment flows:
   - Successful payment
   - Failed payment
   - Timeout scenario
   - Cancelled payment
3. Verify webhook callbacks
4. Test error handling

**Test Phone Numbers:**

- M-Pesa Sandbox: Use test numbers provided by Safaricom
- Ensure each provider has test credentials

### 5. Production Deployment

**Checklist:**

- [ ] Replace sandbox URLs with production URLs
- [ ] Update to production API credentials
- [ ] Setup SSL certificate for webhook endpoints
- [ ] Configure production callback URLs
- [ ] Implement logging and monitoring
- [ ] Setup error alerting
- [ ] Test with small amounts first
- [ ] Verify reconciliation process
- [ ] Setup automated settlement monitoring

### 6. Monitoring & Logging

```typescript
// Add comprehensive logging
class PaymentLogger {
  static logTransaction(transaction: PaymentTransaction, action: string) {
    console.log({
      timestamp: new Date().toISOString(),
      action,
      transactionId: transaction.id,
      provider: transaction.provider,
      amount: transaction.amount,
      status: transaction.status,
    });

    // Send to monitoring service (e.g., Sentry, LogRocket)
  }

  static logError(error: Error, context: any) {
    console.error({
      timestamp: new Date().toISOString(),
      error: error.message,
      stack: error.stack,
      context,
    });
  }
}
```

## Usage in Application

### Initiating Payment

```typescript
import { paymentGateway } from "@/services/payment-gateway";

const handlePayment = async () => {
  try {
    const response = await paymentGateway.initiatePayment({
      provider: "mpesa",
      phoneNumber: "+255712345678",
      amount: 2000,
      predictionId: 123,
      userId: "user123",
      callbackUrl: "https://yourdomain.com/api/payments/callback",
    });

    if (response.success) {
      // Show success message
      alert(response.message);

      // Poll for status updates
      const checkStatus = setInterval(async () => {
        const status = await paymentGateway.checkPaymentStatus(
          response.transactionId,
        );

        if (status.status === "completed") {
          clearInterval(checkStatus);
          // Handle successful payment
        } else if (status.status === "failed") {
          clearInterval(checkStatus);
          // Handle failed payment
        }
      }, 3000); // Check every 3 seconds
    } else {
      alert("Payment failed: " + response.message);
    }
  } catch (error) {
    console.error("Payment error:", error);
  }
};
```

## Troubleshooting

### Common Issues

1. **Payment Request Not Reaching Phone**
   - Verify phone number format
   - Check if provider API is accessible
   - Ensure merchant account is active

2. **Webhook Not Receiving Callbacks**
   - Verify callback URL is publicly accessible
   - Check SSL certificate validity
   - Ensure webhook endpoint is properly configured

3. **Payment Status Not Updating**
   - Check webhook signature verification
   - Verify transaction ID mapping
   - Review error logs

## Support Contacts

- **M-Pesa:** apisupport@safaricom.co.ke
- **Tigo Pesa:** business@tigo.co.tz
- **Airtel Money:** api.support@airtel.com
- **HaloPesa:** business@halotel.co.tz

## Additional Resources

- [M-Pesa Developer Portal](https://developer.safaricom.co.ke)
- [Airtel Developer Portal](https://developers.airtel.africa)
- [Tanzania Communications Regulatory Authority](https://www.tcra.go.tz)

---

**Note:** This integration requires backend infrastructure to handle secure API communication and webhook processing. The current implementation includes frontend mock functionality that should be replaced with actual backend API calls for production use.
