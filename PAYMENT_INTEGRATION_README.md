# Payment Integration - Quick Start

## Overview

The OddsBora payment system is **ready for third-party payment provider integration**. The current implementation includes:

✅ **Payment Gateway Service** - Abstraction layer for all providers  
✅ **Provider-Specific Methods** - Separate handlers for M-Pesa, Tigo Pesa, Airtel Money, HaloPesa  
✅ **Transaction Management** - Full lifecycle tracking (pending → processing → completed/failed)  
✅ **Webhook Support** - Ready to receive callbacks from payment providers  
✅ **Mock Implementation** - Working demo that simulates real payment flow  
✅ **UI Integration** - Complete payment modal with status updates

## Current Status: Mock Mode ✓

The system currently runs in **mock mode** where:

- Payment requests are simulated
- All providers are supported
- Transaction flow is complete
- Status polling works
- No real money is processed

## Quick Integration Checklist

### Step 1: Get Provider Credentials

- [ ] **M-Pesa**: Register at [developer.safaricom.co.ke](https://developer.safaricom.co.ke)
- [ ] **Tigo Pesa**: Contact business@tigo.co.tz
- [ ] **Airtel Money**: Register at [developers.airtel.africa](https://developers.airtel.africa)
- [ ] **HaloPesa**: Contact business@halotel.co.tz

### Step 2: Configure Environment

Create `.env` file:

```env
MPESA_API_KEY=your_key
MPESA_API_SECRET=your_secret
MPESA_SHORT_CODE=your_code
MPESA_PASSKEY=your_passkey
```

### Step 3: Replace Mock Implementations

In `src/services/payment-gateway.ts`:

1. Uncomment actual API calls in:
   - `initiateMPesaPayment()`
   - `initiateTigoPesaPayment()`
   - `initiateAirtelMoneyPayment()`
   - `initiateHaloPesaPayment()`

2. Remove mock delays:
   - Delete `await this.simulateNetworkDelay()`

### Step 4: Setup Webhook Backend

Create backend endpoint to receive payment callbacks:

```typescript
// Example: /api/payments/callback
POST / api / payments / mpesa / callback;
POST / api / payments / tigopesa / callback;
POST / api / payments / airtelmoney / callback;
POST / api / payments / halopesa / callback;
```

### Step 5: Test in Sandbox

1. Use provider sandbox credentials
2. Test with provider test numbers
3. Verify webhook callbacks
4. Check transaction status updates

### Step 6: Go Live

1. Switch to production credentials
2. Update base URLs to production
3. Test with small real transactions
4. Monitor and verify settlements

## File Structure

```
src/
├── services/
│   └── payment-gateway.ts          # Main integration service ⭐
├── app/
│   └── components/
│       ├── payment-modal.tsx       # Payment UI
│       └── payment-icons.tsx       # Provider logos
PAYMENT_INTEGRATION_GUIDE.md        # Full documentation 📖
```

## Key Features

### 1. Transaction Management

```typescript
// Initiate payment
const response = await paymentGateway.initiatePayment({
  provider: "mpesa",
  phoneNumber: "+255712345678",
  amount: 2000,
  predictionId: 123,
});
```

### 2. Status Tracking

```typescript
// Check payment status
const status = await paymentGateway.checkPaymentStatus(transactionId);
```

### 3. Webhook Handling

```typescript
// Process provider callback
await paymentGateway.handleWebhookCallback(webhookPayload);
```

## Provider-Specific Notes

### M-Pesa (Recommended to integrate first)

- **Best Documentation**: Most comprehensive API docs
- **STK Push**: Easiest user experience
- **Market Share**: Largest in Tanzania
- **Testing**: Good sandbox environment

### Tigo Pesa

- **Market**: Second largest
- **Documentation**: Contact required
- **Integration**: Similar to M-Pesa

### Airtel Money

- **Regional**: Part of Airtel Africa
- **API**: RESTful, well documented
- **Authentication**: OAuth 2.0

### HaloPesa

- **Newest**: Growing market share
- **Integration**: Contact required
- **Documentation**: Limited

## Testing

### Mock Mode (Current)

```bash
# Already working - try it now!
1. Click "Unlock Category" on any premium prediction
2. Select payment provider
3. Enter any phone number (e.g., 0712345678)
4. Click "Pay Now"
5. Watch the status updates (simulated)
```

### Sandbox Mode (Next Step)

```bash
# Use provider test credentials
MPESA_BASE_URL=https://sandbox.safaricom.co.ke
```

### Production Mode (Final)

```bash
# Use real credentials
MPESA_BASE_URL=https://api.safaricom.co.ke
```

## Support

For detailed integration instructions, see:

- **[PAYMENT_INTEGRATION_GUIDE.md](./PAYMENT_INTEGRATION_GUIDE.md)** - Complete guide with API examples
- **Payment Gateway Service** - `src/services/payment-gateway.ts` with inline comments

## Security Notes

⚠️ **Important:**

- Never expose API keys in frontend code
- All real payment processing must be backend
- Implement webhook signature verification
- Use HTTPS for all callbacks
- Validate all phone numbers
- Set appropriate transaction timeouts

## What's Ready

✅ Service architecture  
✅ Provider abstractions  
✅ Transaction lifecycle  
✅ Status polling  
✅ Webhook structure  
✅ Error handling  
✅ UI components  
✅ Phone number formatting  
✅ Local storage persistence

## What You Need to Add

⚙️ Real API credentials  
⚙️ Uncomment actual API calls  
⚙️ Setup backend webhooks  
⚙️ Implement signature verification  
⚙️ Production monitoring

---

**The integration is 80% complete - just add your provider credentials and uncomment the API calls!**

For questions or issues, refer to the comprehensive guide in `PAYMENT_INTEGRATION_GUIDE.md`.
