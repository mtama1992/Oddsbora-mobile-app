/**
 * Twilio SMS Service for OTP Authentication
 * 
 * This service handles sending OTP codes via Twilio SMS API
 * Make sure to set your Twilio credentials in environment variables
 */

// Twilio Configuration
const TWILIO_CONFIG = {
  accountSid: import.meta.env.VITE_TWILIO_ACCOUNT_SID || 'YOUR_ACCOUNT_SID',
  authToken: import.meta.env.VITE_TWILIO_AUTH_TOKEN || 'YOUR_AUTH_TOKEN',
  phoneNumber: import.meta.env.VITE_TWILIO_PHONE_NUMBER || 'YOUR_TWILIO_PHONE',
  serviceSid: import.meta.env.VITE_TWILIO_SERVICE_SID, // Optional: for Verify API
};

interface SendOTPResponse {
  success: boolean;
  message: string;
  otp?: string; // Only for development/testing
  sid?: string; // Twilio message SID
}

interface VerifyOTPResponse {
  success: boolean;
  message: string;
}

/**
 * Send OTP via Twilio SMS
 * @param phoneNumber - Recipient phone number in E.164 format (+255...)
 * @param otp - The OTP code to send
 * @returns Response object with success status
 */
export async function sendOTPViaTwilio(phoneNumber: string, otp: string): Promise<SendOTPResponse> {
  try {
    // Format phone number to E.164 format
    const formattedPhone = formatPhoneNumber(phoneNumber);
    
    // OTP message
    const message = `Your OddsBora verification code is: ${otp}\n\nThis code will expire in 5 minutes.\nDo not share this code with anyone.`;

    // Check if Twilio credentials are configured
    if (!TWILIO_CONFIG.accountSid || TWILIO_CONFIG.accountSid === 'YOUR_ACCOUNT_SID') {
      console.warn('Twilio credentials not configured. Running in demo mode.');
      console.log(`[DEMO] SMS to ${formattedPhone}: ${message}`);
      
      // Return success in demo mode
      return {
        success: true,
        message: 'OTP sent (Demo Mode)',
        otp: otp, // Include OTP in demo mode for testing
      };
    }

    // Call Twilio API
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_CONFIG.accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${TWILIO_CONFIG.accountSid}:${TWILIO_CONFIG.authToken}`),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: formattedPhone,
          From: TWILIO_CONFIG.phoneNumber,
          Body: message,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Twilio API error:', data);
      throw new Error(data.message || 'Failed to send SMS');
    }

    console.log('SMS sent successfully:', data.sid);

    return {
      success: true,
      message: 'OTP sent successfully',
      sid: data.sid,
    };
  } catch (error) {
    console.error('Error sending OTP via Twilio:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to send OTP',
    };
  }
}

/**
 * Send OTP using Twilio Verify API (recommended for production)
 * This uses Twilio's Verify service which handles OTP generation and validation
 * @param phoneNumber - Recipient phone number
 * @returns Response object with success status
 */
export async function sendOTPViaVerifyAPI(phoneNumber: string): Promise<SendOTPResponse> {
  try {
    const formattedPhone = formatPhoneNumber(phoneNumber);

    if (!TWILIO_CONFIG.serviceSid) {
      console.warn('Twilio Verify Service SID not configured. Use sendOTPViaTwilio instead.');
      // Fall back to regular SMS
      const otp = generateOTP();
      return sendOTPViaTwilio(phoneNumber, otp);
    }

    // Call Twilio Verify API
    const response = await fetch(
      `https://verify.twilio.com/v2/Services/${TWILIO_CONFIG.serviceSid}/Verifications`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${TWILIO_CONFIG.accountSid}:${TWILIO_CONFIG.authToken}`),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: formattedPhone,
          Channel: 'sms',
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Twilio Verify API error:', data);
      throw new Error(data.message || 'Failed to send verification code');
    }

    console.log('Verification code sent via Verify API:', data.sid);

    return {
      success: true,
      message: 'Verification code sent successfully',
      sid: data.sid,
    };
  } catch (error) {
    console.error('Error sending OTP via Verify API:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to send verification code',
    };
  }
}

/**
 * Verify OTP using Twilio Verify API
 * @param phoneNumber - Phone number to verify
 * @param code - OTP code entered by user
 * @returns Response object with verification status
 */
export async function verifyOTPViaVerifyAPI(phoneNumber: string, code: string): Promise<VerifyOTPResponse> {
  try {
    const formattedPhone = formatPhoneNumber(phoneNumber);

    if (!TWILIO_CONFIG.serviceSid) {
      console.warn('Twilio Verify Service SID not configured.');
      return {
        success: false,
        message: 'Verification service not configured',
      };
    }

    // Call Twilio Verify API
    const response = await fetch(
      `https://verify.twilio.com/v2/Services/${TWILIO_CONFIG.serviceSid}/VerificationCheck`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${TWILIO_CONFIG.accountSid}:${TWILIO_CONFIG.authToken}`),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: formattedPhone,
          Code: code,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Twilio Verify check error:', data);
      throw new Error(data.message || 'Verification failed');
    }

    if (data.status === 'approved') {
      return {
        success: true,
        message: 'Verification successful',
      };
    } else {
      return {
        success: false,
        message: 'Invalid verification code',
      };
    }
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Verification failed',
    };
  }
}

/**
 * Generate a 6-digit OTP
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Format phone number to E.164 format
 * Converts Tanzania numbers to +255 format
 */
export function formatPhoneNumber(phoneNumber: string): string {
  // Remove all non-digit characters
  let cleaned = phoneNumber.replace(/\D/g, '');
  
  // If starts with 0, replace with 255
  if (cleaned.startsWith('0')) {
    cleaned = '255' + cleaned.substring(1);
  }
  
  // Add + prefix if not present
  if (!cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }
  
  return cleaned;
}

/**
 * Check if Twilio is properly configured
 */
export function isTwilioConfigured(): boolean {
  return !!(
    TWILIO_CONFIG.accountSid &&
    TWILIO_CONFIG.accountSid !== 'YOUR_ACCOUNT_SID' &&
    TWILIO_CONFIG.authToken &&
    TWILIO_CONFIG.authToken !== 'YOUR_AUTH_TOKEN' &&
    TWILIO_CONFIG.phoneNumber &&
    TWILIO_CONFIG.phoneNumber !== 'YOUR_TWILIO_PHONE'
  );
}

export default {
  sendOTPViaTwilio,
  sendOTPViaVerifyAPI,
  verifyOTPViaVerifyAPI,
  generateOTP,
  formatPhoneNumber,
  isTwilioConfigured,
};
