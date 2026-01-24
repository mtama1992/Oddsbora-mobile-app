/**
 * Payment Gateway Integration Service
 * 
 * This service provides an abstraction layer for integrating with third-party
 * mobile money payment providers in Tanzania (M-Pesa, Mixx by Yas, Airtel Money, HaloPesa)
 * 
 * To integrate with real payment providers, implement the provider-specific logic
 * in the respective methods and replace the mock implementations.
 */

// Payment Provider Types
export type PaymentProvider = 'mpesa' | 'mixxbyyas' | 'airtelmoney' | 'halopesa';

// Payment Status
export type PaymentStatus = 
  | 'pending'      // Payment initiated, waiting for user action
  | 'processing'   // User confirmed, processing with provider
  | 'completed'    // Payment successful
  | 'failed'       // Payment failed
  | 'cancelled'    // Payment cancelled by user
  | 'timeout';     // Payment timed out

// Payment Transaction Interface
export interface PaymentTransaction {
  id: string;
  provider: PaymentProvider;
  phoneNumber: string;
  amount: number;
  currency: string;
  reference: string;
  status: PaymentStatus;
  predictionId: number;
  userId?: string;
  createdAt: string;
  updatedAt: string;
  providerTransactionId?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

// Payment Initialization Request
export interface PaymentInitRequest {
  provider: PaymentProvider;
  phoneNumber: string;
  amount: number;
  predictionId: number;
  userId?: string;
  callbackUrl?: string;
}

// Payment Initialization Response
export interface PaymentInitResponse {
  success: boolean;
  transactionId: string;
  status: PaymentStatus;
  message: string;
  checkoutRequestId?: string; // For M-Pesa STK Push
  providerReference?: string;
  expiresAt?: string;
}

// Payment Status Check Response
export interface PaymentStatusResponse {
  transactionId: string;
  status: PaymentStatus;
  amount?: number;
  completedAt?: string;
  errorMessage?: string;
}

// Webhook Payload (from payment provider)
export interface PaymentWebhookPayload {
  provider: PaymentProvider;
  transactionId: string;
  providerTransactionId: string;
  status: PaymentStatus;
  amount: number;
  phoneNumber: string;
  timestamp: string;
  signature?: string; // For webhook verification
  [key: string]: any;
}

/**
 * Payment Configuration
 * Replace these with actual credentials from payment providers
 */
export const PAYMENT_CONFIG = {
  mpesa: {
    apiKey: import.meta.env.VITE_MPESA_API_KEY || 'YOUR_MPESA_API_KEY',
    apiSecret: import.meta.env.VITE_MPESA_API_SECRET || 'YOUR_MPESA_API_SECRET',
    shortCode: import.meta.env.VITE_MPESA_SHORT_CODE || 'YOUR_SHORTCODE',
    passkey: import.meta.env.VITE_MPESA_PASSKEY || 'YOUR_PASSKEY',
    baseUrl: import.meta.env.VITE_MPESA_BASE_URL || 'https://sandbox.safaricom.co.ke',
  },
  mixxbyyas: {
    apiKey: import.meta.env.VITE_MIXXBYYAS_API_KEY || 'YOUR_MIXXBYYAS_API_KEY',
    merchantCode: import.meta.env.VITE_MIXXBYYAS_MERCHANT_CODE || 'YOUR_MERCHANT_CODE',
    baseUrl: import.meta.env.VITE_MIXXBYYAS_BASE_URL || 'https://api.mixxbyyas.co.tz',
  },
  airtelmoney: {
    apiKey: import.meta.env.VITE_AIRTEL_API_KEY || 'YOUR_AIRTEL_API_KEY',
    merchantId: import.meta.env.VITE_AIRTEL_MERCHANT_ID || 'YOUR_MERCHANT_ID',
    baseUrl: import.meta.env.VITE_AIRTEL_BASE_URL || 'https://openapi.airtel.africa',
  },
  halopesa: {
    apiKey: import.meta.env.VITE_HALOPESA_API_KEY || 'YOUR_HALOPESA_API_KEY',
    merchantCode: import.meta.env.VITE_HALOPESA_MERCHANT_CODE || 'YOUR_MERCHANT_CODE',
    baseUrl: import.meta.env.VITE_HALOPESA_BASE_URL || 'https://api.halopesa.co.tz',
  },
};

/**
 * Payment Gateway Service
 */
class PaymentGatewayService {
  private transactions: Map<string, PaymentTransaction> = new Map();

  /**
   * Initialize a payment transaction
   * 
   * @param request Payment initialization request
   * @returns Payment initialization response
   * 
   * TODO: Replace mock implementation with actual provider API calls
   */
  async initiatePayment(request: PaymentInitRequest): Promise<PaymentInitResponse> {
    try {
      // Generate unique transaction ID
      const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Format phone number (ensure it's in correct format)
      const formattedPhone = this.formatPhoneNumber(request.phoneNumber);
      
      // Create transaction record
      const transaction: PaymentTransaction = {
        id: transactionId,
        provider: request.provider,
        phoneNumber: formattedPhone,
        amount: request.amount,
        currency: 'TZS',
        reference: `PRED-${request.predictionId}`,
        status: 'pending',
        predictionId: request.predictionId,
        userId: request.userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: {
          callbackUrl: request.callbackUrl,
        },
      };

      // Store transaction
      this.transactions.set(transactionId, transaction);
      this.saveToLocalStorage(transaction);

      // Route to appropriate provider
      let response: PaymentInitResponse;
      
      switch (request.provider) {
        case 'mpesa':
          response = await this.initiateMPesaPayment(transaction);
          break;
        case 'mixxbyyas':
          response = await this.initiateMixxByYasPayment(transaction);
          break;
        case 'airtelmoney':
          response = await this.initiateAirtelMoneyPayment(transaction);
          break;
        case 'halopesa':
          response = await this.initiateHaloPesaPayment(transaction);
          break;
        default:
          throw new Error(`Unsupported payment provider: ${request.provider}`);
      }

      // Update transaction status
      transaction.status = response.status;
      transaction.updatedAt = new Date().toISOString();
      if (response.providerReference) {
        transaction.providerTransactionId = response.providerReference;
      }
      this.transactions.set(transactionId, transaction);
      this.saveToLocalStorage(transaction);

      return response;
    } catch (error) {
      console.error('Payment initiation error:', error);
      return {
        success: false,
        transactionId: '',
        status: 'failed',
        message: error instanceof Error ? error.message : 'Payment initiation failed',
      };
    }
  }

  /**
   * M-Pesa STK Push Integration
   * 
   * TODO: Implement actual M-Pesa STK Push API integration
   * Documentation: https://developer.safaricom.co.ke/docs
   */
  private async initiateMPesaPayment(transaction: PaymentTransaction): Promise<PaymentInitResponse> {
    console.log('Initiating M-Pesa payment:', transaction);
    
    // MOCK IMPLEMENTATION - Replace with actual API call
    // Example M-Pesa STK Push API call:
    /*
    const timestamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
    const password = Buffer.from(
      `${PAYMENT_CONFIG.mpesa.shortCode}${PAYMENT_CONFIG.mpesa.passkey}${timestamp}`
    ).toString('base64');

    const response = await fetch(`${PAYMENT_CONFIG.mpesa.baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${await this.getMPesaAccessToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        BusinessShortCode: PAYMENT_CONFIG.mpesa.shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: transaction.amount,
        PartyA: transaction.phoneNumber,
        PartyB: PAYMENT_CONFIG.mpesa.shortCode,
        PhoneNumber: transaction.phoneNumber,
        CallBackURL: transaction.metadata?.callbackUrl || 'https://yourdomain.com/api/payments/callback',
        AccountReference: transaction.reference,
        TransactionDesc: `Payment for Prediction ${transaction.predictionId}`,
      }),
    });

    const data = await response.json();
    */

    // Mock successful response
    await this.simulateNetworkDelay();
    
    return {
      success: true,
      transactionId: transaction.id,
      status: 'pending',
      message: 'Payment request sent. Please check your phone and enter your M-Pesa PIN.',
      checkoutRequestId: `MOCK-CHECKOUT-${Date.now()}`,
      providerReference: `MPESA-${Date.now()}`,
      expiresAt: new Date(Date.now() + 2 * 60 * 1000).toISOString(), // 2 minutes
    };
  }

  /**
   * Mixx by Yas Integration
   * 
   * TODO: Implement actual Mixx by Yas API integration
   */
  private async initiateMixxByYasPayment(transaction: PaymentTransaction): Promise<PaymentInitResponse> {
    console.log('Initiating Mixx by Yas payment:', transaction);
    
    // MOCK IMPLEMENTATION - Replace with actual API call
    await this.simulateNetworkDelay();
    
    return {
      success: true,
      transactionId: transaction.id,
      status: 'pending',
      message: 'Payment request sent. Please check your phone for Mixx by Yas prompt.',
      providerReference: `MIXXBYYAS-${Date.now()}`,
      expiresAt: new Date(Date.now() + 2 * 60 * 1000).toISOString(),
    };
  }

  /**
   * Airtel Money Integration
   * 
   * TODO: Implement actual Airtel Money API integration
   */
  private async initiateAirtelMoneyPayment(transaction: PaymentTransaction): Promise<PaymentInitResponse> {
    console.log('Initiating Airtel Money payment:', transaction);
    
    // MOCK IMPLEMENTATION - Replace with actual API call
    await this.simulateNetworkDelay();
    
    return {
      success: true,
      transactionId: transaction.id,
      status: 'pending',
      message: 'Payment request sent. Please check your phone for Airtel Money prompt.',
      providerReference: `AIRTEL-${Date.now()}`,
      expiresAt: new Date(Date.now() + 2 * 60 * 1000).toISOString(),
    };
  }

  /**
   * HaloPesa Integration
   * 
   * TODO: Implement actual HaloPesa API integration
   */
  private async initiateHaloPesaPayment(transaction: PaymentTransaction): Promise<PaymentInitResponse> {
    console.log('Initiating HaloPesa payment:', transaction);
    
    // MOCK IMPLEMENTATION - Replace with actual API call
    await this.simulateNetworkDelay();
    
    return {
      success: true,
      transactionId: transaction.id,
      status: 'pending',
      message: 'Payment request sent. Please check your phone for HaloPesa prompt.',
      providerReference: `HALO-${Date.now()}`,
      expiresAt: new Date(Date.now() + 2 * 60 * 1000).toISOString(),
    };
  }

  /**
   * Check payment status
   * 
   * @param transactionId Transaction ID to check
   * @returns Payment status response
   */
  async checkPaymentStatus(transactionId: string): Promise<PaymentStatusResponse> {
    const transaction = this.transactions.get(transactionId) || this.loadFromLocalStorage(transactionId);
    
    if (!transaction) {
      return {
        transactionId,
        status: 'failed',
        errorMessage: 'Transaction not found',
      };
    }

    // TODO: Implement actual status check with provider APIs
    // For now, return stored status
    return {
      transactionId: transaction.id,
      status: transaction.status,
      amount: transaction.amount,
      completedAt: transaction.status === 'completed' ? transaction.updatedAt : undefined,
      errorMessage: transaction.errorMessage,
    };
  }

  /**
   * Handle webhook callback from payment provider
   * 
   * @param payload Webhook payload from provider
   * 
   * TODO: Implement webhook signature verification for security
   */
  async handleWebhookCallback(payload: PaymentWebhookPayload): Promise<void> {
    console.log('Received webhook:', payload);

    // Verify webhook signature (TODO: Implement per provider)
    // if (!this.verifyWebhookSignature(payload)) {
    //   throw new Error('Invalid webhook signature');
    // }

    const transaction = this.transactions.get(payload.transactionId);
    if (!transaction) {
      console.error('Transaction not found for webhook:', payload.transactionId);
      return;
    }

    // Update transaction
    transaction.status = payload.status;
    transaction.providerTransactionId = payload.providerTransactionId;
    transaction.updatedAt = new Date().toISOString();
    
    if (payload.status === 'failed' && payload.errorMessage) {
      transaction.errorMessage = payload.errorMessage;
    }

    this.transactions.set(transaction.id, transaction);
    this.saveToLocalStorage(transaction);

    // Trigger any callbacks or notifications
    if (payload.status === 'completed') {
      this.onPaymentSuccess(transaction);
    } else if (payload.status === 'failed') {
      this.onPaymentFailure(transaction);
    }
  }

  /**
   * Handle successful payment
   */
  private onPaymentSuccess(transaction: PaymentTransaction): void {
    console.log('Payment successful:', transaction);
    
    // Save to purchases
    const purchasesKey = 'purchases';
    const existing = JSON.parse(localStorage.getItem(purchasesKey) || '[]');
    const record = {
      id: transaction.id,
      predictionId: transaction.predictionId,
      amount: transaction.amount,
      method: transaction.provider,
      phone: transaction.phoneNumber,
      timestamp: transaction.updatedAt,
      status: 'completed',
    };
    localStorage.setItem(purchasesKey, JSON.stringify([record, ...existing]));
    
    // Dispatch event for UI updates
    window.dispatchEvent(new Event('purchasesUpdated'));
    window.dispatchEvent(new CustomEvent('paymentCompleted', { detail: transaction }));
  }

  /**
   * Handle failed payment
   */
  private onPaymentFailure(transaction: PaymentTransaction): void {
    console.log('Payment failed:', transaction);
    window.dispatchEvent(new CustomEvent('paymentFailed', { detail: transaction }));
  }

  /**
   * Utility: Format phone number to E.164 format
   */
  private formatPhoneNumber(phone: string): string {
    // Remove any non-digit characters
    let cleaned = phone.replace(/\D/g, '');
    
    // If starts with 0, replace with 255 (Tanzania country code)
    if (cleaned.startsWith('0')) {
      cleaned = '255' + cleaned.substring(1);
    }
    
    // If doesn't start with 255, add it
    if (!cleaned.startsWith('255')) {
      cleaned = '255' + cleaned;
    }
    
    return cleaned;
  }

  /**
   * Utility: Save transaction to localStorage
   */
  private saveToLocalStorage(transaction: PaymentTransaction): void {
    const key = `payment_txn_${transaction.id}`;
    localStorage.setItem(key, JSON.stringify(transaction));
    
    // Keep index of all transactions
    const indexKey = 'payment_transactions_index';
    const index = JSON.parse(localStorage.getItem(indexKey) || '[]');
    if (!index.includes(transaction.id)) {
      index.push(transaction.id);
      localStorage.setItem(indexKey, JSON.stringify(index));
    }
  }

  /**
   * Utility: Load transaction from localStorage
   */
  private loadFromLocalStorage(transactionId: string): PaymentTransaction | null {
    const key = `payment_txn_${transactionId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  /**
   * Utility: Simulate network delay for mock APIs
   */
  private async simulateNetworkDelay(ms: number = 1000): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get all transactions
   */
  getAllTransactions(): PaymentTransaction[] {
    const indexKey = 'payment_transactions_index';
    const index = JSON.parse(localStorage.getItem(indexKey) || '[]');
    return index.map((id: string) => this.loadFromLocalStorage(id)).filter(Boolean);
  }
}

// Export singleton instance
export const paymentGateway = new PaymentGatewayService();
