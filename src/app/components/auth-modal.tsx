import { useState } from 'react';
import { X, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { sendOTPViaTwilio, generateOTP, isTwilioConfigured } from '@/services/twilio-service';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: (user: User) => void;
  defaultTab?: 'login' | 'register';
}

interface User {
  phoneNumber: string;
  password: string;
  name?: string;
  email?: string;
}

export function AuthModal({ isOpen, onClose, onLoginSuccess, defaultTab = 'login' }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(defaultTab);
  
  // Login states
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  // Register states
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [registerStep, setRegisterStep] = useState<'details' | 'otp' | 'success'>('details');
  
  // Common states
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validatePhoneNumber = (phone: string) => {
    const tanzaniaRegex = /^(\+255|0)[67]\d{8}$/;
    return tanzaniaRegex.test(phone.replace(/\s/g, ''));
  };

  const handleLogin = async () => {
    setError('');

    if (!validatePhoneNumber(loginPhone)) {
      setError('Please enter a valid Tanzania phone number');
      return;
    }

    if (!loginPassword || loginPassword.length < 6) {
      setError('Invalid password');
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Test credentials
      const testUser = {
        phoneNumber: '+255715580383',
        password: '123456',
        name: 'Test User',
        email: 'test@oddbora.com'
      };

      if (loginPhone === testUser.phoneNumber && loginPassword === testUser.password) {
        if (onLoginSuccess) {
          onLoginSuccess(testUser);
        }
        setSuccess(true);
        setTimeout(() => {
          onClose();
          resetForms();
        }, 2000);
        return;
      }

      // Get registered users from localStorage
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      const user = registeredUsers.find(
        (u: any) => u.phoneNumber === loginPhone && u.password === loginPassword
      );

      if (!user) {
        setError('Invalid phone number or password');
        setLoading(false);
        return;
      }

      if (onLoginSuccess) {
        onLoginSuccess(user);
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
        resetForms();
      }, 2000);
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setError('');

    if (!validatePhoneNumber(registerPhone)) {
      setError('Please enter a valid Tanzania phone number');
      return;
    }

    if (!registerName.trim()) {
      setError('Please enter your full name');
      return;
    }

    if (!registerPassword || registerPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (registerPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Check if user already exists
    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    if (registeredUsers.some((u: any) => u.phoneNumber === registerPhone)) {
      setError('Phone number already registered');
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Generate OTP
      const mockOtp = generateOTP();
      setGeneratedOtp(mockOtp);

      // Send OTP via Twilio
      const twilioConfigured = isTwilioConfigured();
      const result = await sendOTPViaTwilio(registerPhone, mockOtp);

      if (!result.success) {
        setError(`Failed to send OTP: ${result.message}`);
        setLoading(false);
        return;
      }

      // Show OTP in alert only if Twilio is not configured (demo mode)
      if (!twilioConfigured) {
        alert(`🔐 Demo Mode - Your OTP is: ${mockOtp}\n\n(In production, this will be sent via SMS)`);
      } else {
        alert(`📱 OTP sent to ${registerPhone}\n\nPlease check your phone for the verification code.`);
      }

      console.log(`OTP sent to ${registerPhone}: ${twilioConfigured ? '[SENT VIA TWILIO]' : mockOtp}`);
      setRegisterStep('otp');
    } catch (err) {
      setError('Registration failed. Please try again.');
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

    if (otp !== generatedOtp) {
      setError('Invalid OTP. Please try again.');
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const user: User = {
        phoneNumber: registerPhone,
        name: registerName,
        password: registerPassword,
        ...(registerEmail && { email: registerEmail }),
      };

      // Save user to localStorage
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      registeredUsers.push(user);
      localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

      if (onLoginSuccess) {
        onLoginSuccess(user);
      }

      setRegisterStep('success');
      setTimeout(() => {
        onClose();
        resetForms();
      }, 2000);
    } catch (err) {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForms = () => {
    setLoginPhone('');
    setLoginPassword('');
    setRegisterPhone('');
    setRegisterName('');
    setRegisterEmail('');
    setRegisterPassword('');
    setConfirmPassword('');
    setOtp('');
    setError('');
    setLoading(false);
    setSuccess(false);
    setGeneratedOtp('');
    setShowLoginPassword(false);
    setShowRegisterPassword(false);
    setShowConfirmPassword(false);
    setRegisterStep('details');
    setActiveTab('login');
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 w-full max-w-md rounded-t-2xl p-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">
            {success ? 'Success!' : registerStep === 'otp' ? 'Verify OTP' : 'Welcome to OddsBora'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Screen */}
        {success || registerStep === 'success' ? (
          <div className="text-center py-6">
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
            <h3 className="text-white font-bold mb-1 text-base">
              {activeTab === 'login' ? 'Login Successful!' : 'Registration Successful!'}
            </h3>
            <p className="text-gray-400 text-sm">
              {activeTab === 'login' ? 'Welcome back!' : 'Welcome to OddsBora!'}
            </p>
          </div>
        ) : registerStep === 'otp' ? (
          /* OTP Verification Step */
          <>
            {error && (
              <div className="mb-3 p-2 bg-red-900/30 border border-red-700 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-red-200 text-xs">{error}</p>
              </div>
            )}

            <p className="text-gray-400 text-xs mb-4">
              Enter the 6-digit OTP sent to {registerPhone}
            </p>

            <div className="mb-4">
              <label className="text-white font-semibold text-xs mb-1 block">
                OTP Code
              </label>
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500 text-center tracking-widest text-lg font-bold"
                maxLength={6}
              />
            </div>

            <Button
              onClick={handleVerifyOtp}
              disabled={otp.length !== 6 || loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 text-sm py-2"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </Button>

            <button
              onClick={() => setRegisterStep('details')}
              className="w-full text-gray-400 hover:text-white text-xs mt-3 transition"
            >
              ← Back to details
            </button>
          </>
        ) : (
          <>
            {/* Tab Navigation */}
            <div className="flex gap-2 mb-4 border-b border-gray-800">
              <button
                onClick={() => {
                  setActiveTab('login');
                  setError('');
                }}
                className={`flex-1 py-2 text-sm font-semibold transition ${
                  activeTab === 'login'
                    ? 'text-green-500 border-b-2 border-green-500'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => {
                  setActiveTab('register');
                  setError('');
                }}
                className={`flex-1 py-2 text-sm font-semibold transition ${
                  activeTab === 'register'
                    ? 'text-green-500 border-b-2 border-green-500'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Register
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-3 p-2 bg-red-900/30 border border-red-700 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-red-200 text-xs">{error}</p>
              </div>
            )}

            {/* Login Tab */}
            {activeTab === 'login' && (
              <>
                <p className="text-gray-400 text-xs mb-4">
                  Enter your credentials to access your account
                </p>

                <div className="mb-3">
                  <label className="text-white font-semibold text-xs mb-1 block">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+255712345678"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
                  />
                </div>

                <div className="mb-4">
                  <label className="text-white font-semibold text-xs mb-1 block">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      placeholder="Enter password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 pr-9 text-sm focus:outline-none focus:border-green-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                    >
                      {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <Button
                  onClick={handleLogin}
                  disabled={loginPhone.length < 10 || loginPassword.length < 6 || loading}
                  className="w-full bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 text-sm py-2"
                >
                  {loading ? 'Logging in...' : 'Login'}
                </Button>
              </>
            )}

            {/* Register Tab */}
            {activeTab === 'register' && (
              <>
                <p className="text-gray-400 text-xs mb-4">
                  Create your account to get started
                </p>

                <div className="mb-3">
                  <label className="text-white font-semibold text-xs mb-1 block">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+255712345678"
                    value={registerPhone}
                    onChange={(e) => setRegisterPhone(e.target.value)}
                    className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
                  />
                  <p className="text-gray-500 text-xs mt-1">
                    +255 or 0 followed by 9 digits
                  </p>
                </div>

                <div className="mb-3">
                  <label className="text-white font-semibold text-xs mb-1 block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
                  />
                </div>

                <div className="mb-3">
                  <label className="text-white font-semibold text-xs mb-1 block">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
                  />
                </div>

                <div className="mb-3">
                  <label className="text-white font-semibold text-xs mb-1 block">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showRegisterPassword ? 'text' : 'password'}
                      placeholder="Minimum 6 characters"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 pr-9 text-sm focus:outline-none focus:border-green-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                    >
                      {showRegisterPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="text-white font-semibold text-xs mb-1 block">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 pr-9 text-sm focus:outline-none focus:border-green-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <Button
                  onClick={handleRegister}
                  disabled={
                    registerPhone.length < 10 ||
                    !registerName.trim() ||
                    registerPassword.length < 6 ||
                    confirmPassword.length < 6 ||
                    loading
                  }
                  className="w-full bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 text-sm py-2"
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
