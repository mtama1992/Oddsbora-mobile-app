/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Twilio
  readonly VITE_TWILIO_ACCOUNT_SID: string
  readonly VITE_TWILIO_AUTH_TOKEN: string
  readonly VITE_TWILIO_PHONE_NUMBER: string
  readonly VITE_TWILIO_SERVICE_SID?: string
  
  // M-Pesa
  readonly VITE_MPESA_API_KEY?: string
  readonly VITE_MPESA_API_SECRET?: string
  readonly VITE_MPESA_SHORT_CODE?: string
  readonly VITE_MPESA_PASSKEY?: string
  readonly VITE_MPESA_BASE_URL?: string
  
  // Mixx by Yas
  readonly VITE_MIXXBYYAS_API_KEY?: string
  readonly VITE_MIXXBYYAS_MERCHANT_CODE?: string
  readonly VITE_MIXXBYYAS_BASE_URL?: string
  
  // Airtel Money
  readonly VITE_AIRTEL_API_KEY?: string
  readonly VITE_AIRTEL_MERCHANT_ID?: string
  readonly VITE_AIRTEL_BASE_URL?: string
  
  // HaloPesa
  readonly VITE_HALOPESA_API_KEY?: string
  readonly VITE_HALOPESA_MERCHANT_CODE?: string
  readonly VITE_HALOPESA_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
