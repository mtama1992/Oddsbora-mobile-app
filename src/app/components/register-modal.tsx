import { useState } from 'react';
import { X, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterSuccess?: (user: User) => void;
}

interface User {
  phoneNumber: string;
  name: string;
  password: string;
  email?: string;
}

export function RegisterModal({ isOpen, onClose, onRegisterSuccess }: RegisterModalProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'details' | 'otp' | 'success'>('phone');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validatePhoneNumber = (phone: string) => {
    const tanzaniaRegex = /^(\+255|0)[67]\d{8}$/;
    return tanzaniaRegex.test(phone.replace(/\s/g, ''));
  };

  const validatePassword = (pwd: string) => {
    return pwd.length >= 6;
  };

  const handleSendOtp = async () => {
    setError('');
    setLoading(true);

    if (!validatePhoneNumber(phoneNumber)) {
      setError('Please enter a valid Tanzania phone number');
      setLoading(false);
      return;
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const mockOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(mockOtp);
      console.log(`Mock OTP for ${phoneNumber}: ${mockOtp}`);

      setStep('details');
    } catch (err) {
      setError('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueToOtp = async () => {
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name');
      return;
    }

    if (!password) {
      setError('Please enter a password');
      return;
    }

    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setStep('otp');
    } catch (err) {
      setError('Failed to continue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const user: User = {
        phoneNumber,
        name,
        password,
        ...(email && { email }),
      };

      // Save user to localStorage
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      registeredUsers.push(user);
      localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

      if (onRegisterSuccess) {
        onRegisterSuccess(user);
      }

      setStep('success');
      setTimeout(() => {
        onClose();
        setStep('phone');
        resetForm();
      }, 2000);
    } catch (err) {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPhoneNumber('');
    setName('');
    setPassword('');
    setConfirmPassword('');
    setEmail('');
    setOtp('');
    setError('');
    setLoading(false);
    setGeneratedOtp('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center"
        onClick={onClose}
      >
        <div
          className="bg-gray-900 w-full max-w-md rounded-t-2xl p-6 max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">
              {step === 'phone' && 'Create Account'}
              {step === 'details' && 'Account Details'}
              {step === 'otp' && 'Verify OTP'}
              {step === 'success' && 'Success!'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          )}

          {step === 'phone' ? (
            <>
              <p className="text-gray-400 text-sm mb-6">
                Enter your Tanzania phone number to create your account
              </p>

              <div className="mb-6">
                <label className="text-white font-semibold text-sm mb-2 block">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+255 612 345 678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-green-500"
                />
                <p className="text-gray-500 text-xs mt-2">
                  Format: +255 or 0 followed by 9 digits
                </p>
              </div>

              <Button
                onClick={handleSendOtp}
                disabled={phoneNumber.length < 10 || loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Continue'}
              </Button>
            </>
          ) : step === 'details' ? (
            <>
              <p className="text-gray-400 text-sm mb-6">
                Complete your account details
              </p>

              <div className="mb-4">
                <label className="text-white font-semibold text-sm mb-2 block">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-green-500"
                />
                <p className="text-gray-500 text-xs mt-1">Required</p>
              </div>

              <div className="mb-4">
                <label className="text-white font-semibold text-sm mb-2 block">
                  Password <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 pr-10 focus:outline-none focus:border-green-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-gray-500 text-xs mt-1">
                  Use at least 6 characters
                </p>
              </div>

              <div className="mb-4">
                <label className="text-white font-semibold text-sm mb-2 block">
                  Confirm Password <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 pr-10 focus:outline-none focus:border-green-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <label className="text-white font-semibold text-sm mb-2 block">
                  Email Address <span className="text-gray-500 text-xs">(Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-green-500"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => setStep('phone')}
                  variant="outline"
                  className="flex-1 border-gray-700 text-white hover:bg-gray-800"
                  disabled={loading}
                >
                  Back
                </Button>
                <Button
                  onClick={handleContinueToOtp}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? 'Continuing...' : 'Continue'}
                </Button>
              </div>
            </>
          ) : step === 'otp' ? (
            <>
              <p className="text-gray-400 text-sm mb-6">
                Enter the 6-digit code sent to {phoneNumber}
              </p>

              <div className="mb-6">
                <label className="text-white font-semibold text-sm mb-2 block">
                  OTP Code
                </label>
                <input
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  maxLength={6}
                  className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 text-center text-2xl tracking-widest focus:outline-none focus:border-green-500"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => setStep('details')}
                  variant="outline"
                  className="flex-1 border-gray-700 text-white hover:bg-gray-800"
                  disabled={loading}
                >
                  Back
                </Button>
                <Button
                  onClick={handleVerifyOtp}
                  disabled={otp.length !== 6 || loading}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify'}
                </Button>
              </div>

              <button
                onClick={handleSendOtp}
                disabled={loading}
                className="w-full text-center text-green-500 text-sm mt-4 hover:text-green-400 disabled:opacity-50"
              >
                Resend OTP
              </button>
            </>
          ) : step === 'success' ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <h3 className="text-white font-bold mb-2">Account Created!</h3>
              <p className="text-gray-400 text-sm">Welcome to OddBora, {name}!</p>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
