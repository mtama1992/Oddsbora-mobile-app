import { useState, useEffect } from 'react';
import { X, AlertCircle, CheckCircle, Eye, EyeOff, Smartphone, Mail } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { authService } from '@/services/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: (user: any) => void;
  defaultTab?: 'login' | 'register';
}

type AuthStep = 'phone-entry' | 'otp-verify' | 'success';
type AuthMethod = 'phone' | 'oauth';

export function AuthModalSupabase({ isOpen, onClose, onLoginSuccess, defaultTab = 'login' }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(defaultTab);
  const [authStep, setAuthStep] = useState<AuthStep>('phone-entry');
  const [authMethod, setAuthMethod] = useState<AuthMethod>('phone');
  
  // Phone auth states
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  
  // Common states
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Check if Supabase is configured
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState(false);

  useEffect(() => {
    setIsSupabaseConfigured(authService.isConfigured());
  }, []);

  const validatePhoneNumber = (phone: string) => {
    // E.164 format validation (international format)
    const e164Regex = /^\+[1-9]\d{1,14}$/;
    // Tanzania specific validation
    const tanzaniaRegex = /^(\+255|0)[67]\d{8}$/;
    
    const cleanPhone = phone.replace(/\s/g, '');
    return e164Regex.test(cleanPhone) || tanzaniaRegex.test(cleanPhone);
  };

  const formatPhoneNumber = (phone: string) => {
    // Convert Tanzania format to E.164
    let cleanPhone = phone.replace(/\s/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '+255' + cleanPhone.slice(1);
    }
    return cleanPhone;
  };

  const handlePhoneAuth = async () => {
    setError('');

    if (!isSupabaseConfigured) {
      setError('Supabase authentication is not configured. Please add your credentials to .env file.');
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      setError('Please enter a valid phone number in international format (e.g., +255712345678)');
      return;
    }

    setLoading(true);
    try {
      const formattedPhone = formatPhoneNumber(phoneNumber);
      const { data, error: authError } = await authService.signInWithPhone(formattedPhone);

      if (authError) {
        setError(`Failed to send OTP: ${authError.message}`);
        setLoading(false);
        return;
      }

      console.log('OTP sent successfully to:', formattedPhone);
      setAuthStep('otp-verify');
    } catch (err: any) {
      setError(`Authentication error: ${err.message || 'Please try again'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    setError('');

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const formattedPhone = formatPhoneNumber(phoneNumber);
      const { data, error: verifyError } = await authService.verifyOTP(formattedPhone, otp);

      if (verifyError) {
        setError(`Verification failed: ${verifyError.message}`);
        setLoading(false);
        return;
      }

      if (data?.user) {
        if (onLoginSuccess) {
          onLoginSuccess(data.user);
        }
        setAuthStep('success');
        setSuccess(true);
        setTimeout(() => {
          onClose();
          resetForms();
        }, 2000);
      }
    } catch (err: any) {
      setError(`Verification error: ${err.message || 'Please try again'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');

    if (!isSupabaseConfigured) {
      setError('Supabase authentication is not configured. Please add your credentials to .env file.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: authError } = await authService.signInWithGoogle();

      if (authError) {
        setError(`Google sign-in failed: ${authError.message}`);
        setLoading(false);
        return;
      }

      // OAuth will redirect to Google, so no need to handle success here
      console.log('Redirecting to Google sign-in...');
    } catch (err: any) {
      setError(`Google authentication error: ${err.message || 'Please try again'}`);
      setLoading(false);
    }
  };

  const handleAppleAuth = async () => {
    setError('');

    if (!isSupabaseConfigured) {
      setError('Supabase authentication is not configured. Please add your credentials to .env file.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: authError } = await authService.signInWithApple();

      if (authError) {
        setError(`Apple sign-in failed: ${authError.message}`);
        setLoading(false);
        return;
      }

      // OAuth will redirect to Apple, so no need to handle success here
      console.log('Redirecting to Apple sign-in...');
    } catch (err: any) {
      setError(`Apple authentication error: ${err.message || 'Please try again'}`);
      setLoading(false);
    }
  };

  const resetForms = () => {
    setPhoneNumber('');
    setOtp('');
    setError('');
    setLoading(false);
    setSuccess(false);
    setAuthStep('phone-entry');
    setAuthMethod('phone');
    setActiveTab('login');
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 w-full max-w-md rounded-t-2xl p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">
            {success ? 'Success!' : authStep === 'otp-verify' ? 'Verify OTP' : 'Welcome to OddsBora'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Configuration Warning */}
        {!isSupabaseConfigured && (
          <div className="mb-4 p-3 bg-yellow-900/30 border border-yellow-700 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-yellow-200 text-sm font-semibold">Configuration Required</p>
              <p className="text-yellow-300 text-xs mt-1">
                Please configure Supabase credentials in your .env file to enable authentication.
              </p>
            </div>
          </div>
        )}

        {/* Success Screen */}
        {success && authStep === 'success' ? (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-white font-bold mb-2 text-lg">
              Authentication Successful!
            </h3>
            <p className="text-gray-400 text-sm">
              Welcome to OddsBora!
            </p>
          </div>
        ) : authStep === 'otp-verify' ? (
          /* OTP Verification Step */
          <>
            {error && (
              <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            )}

            <p className="text-gray-400 text-sm mb-6">
              Enter the 6-digit code sent to <span className="text-white font-semibold">{phoneNumber}</span>
            </p>

            <div className="mb-6">
              <label className="text-white font-semibold text-sm mb-2 block">
                Verification Code
              </label>
              <input
                type="text"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-green-500 text-center tracking-widest text-2xl font-bold"
                maxLength={6}
                autoFocus
              />
            </div>

            <Button
              onClick={handleVerifyOTP}
              disabled={otp.length !== 6 || loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 text-sm py-3 mb-3"
            >
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </Button>

            <button
              onClick={() => {
                setAuthStep('phone-entry');
                setOtp('');
                setError('');
              }}
              className="w-full text-gray-400 hover:text-white text-sm transition"
            >
              ← Change phone number
            </button>
          </>
        ) : (
          /* Phone Entry & OAuth Step */
          <>
            {error && (
              <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            )}

            {/* Phone Number Authentication */}
            <div className="mb-6">
              <label className="text-white font-semibold text-sm mb-2 block flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="+255712345678"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-green-500"
              />
              <p className="text-gray-500 text-xs mt-2">
                Enter your number in international format (e.g., +255712345678)
              </p>
            </div>

            <Button
              onClick={handlePhoneAuth}
              disabled={!validatePhoneNumber(phoneNumber) || loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 text-sm py-3 mb-6"
            >
              {loading ? 'Sending Code...' : 'Continue with Phone'}
            </Button>

            {/* Divider */}
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-gray-900 px-3 text-gray-400">Or continue with</span>
              </div>
            </div>

            {/* OAuth Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleGoogleAuth}
                disabled={loading || !isSupabaseConfigured}
                variant="outline"
                className="w-full bg-white hover:bg-gray-100 text-gray-900 border-gray-300 disabled:opacity-50 text-sm py-3 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </Button>

              <Button
                onClick={handleAppleAuth}
                disabled={loading || !isSupabaseConfigured}
                variant="outline"
                className="w-full bg-black hover:bg-gray-900 text-white border-gray-700 disabled:opacity-50 text-sm py-3 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                </svg>
                Continue with Apple
              </Button>
            </div>

            {/* Terms */}
            <p className="text-gray-500 text-xs text-center mt-6">
              By continuing, you agree to OddsBora's Terms of Service and Privacy Policy
            </p>
          </>
        )}
      </div>
    </div>
  );
}
