import { useState } from 'react';
import { X, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: (user: User) => void;
  onRegisterClick?: () => void;
}

interface User {
  phoneNumber: string;
  password: string;
  name?: string;
  email?: string;
}

export function LoginModal({ isOpen, onClose, onLoginSuccess, onRegisterClick }: LoginModalProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'credentials' | 'success'>('credentials');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validatePhoneNumber = (phone: string) => {
    const tanzaniaRegex = /^(\+255|0)[67]\d{8}$/;
    return tanzaniaRegex.test(phone.replace(/\s/g, ''));
  };

  const handleLogin = async () => {
    setError('');

    if (!validatePhoneNumber(phoneNumber)) {
      setError('Please enter a valid Tanzania phone number');
      return;
    }

    if (!password) {
      setError('Please enter your password');
      return;
    }

    if (password.length < 6) {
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

      // Check if it's the test user
      if (phoneNumber === testUser.phoneNumber && password === testUser.password) {
        const loginUser: User = {
          phoneNumber: testUser.phoneNumber,
          password: testUser.password,
          name: testUser.name,
          email: testUser.email,
        };

        if (onLoginSuccess) {
          onLoginSuccess(loginUser);
        }

        setStep('success');
        setTimeout(() => {
          onClose();
          setStep('credentials');
          resetForm();
        }, 2000);
        setLoading(false);
        return;
      }

      // Get registered users from localStorage
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      
      // Find user with matching phone and password
      const user = registeredUsers.find(
        (u: any) => u.phoneNumber === phoneNumber && u.password === password
      );

      if (!user) {
        setError('Invalid phone number or password');
        setLoading(false);
        return;
      }

      // Login successful
      const loginUser: User = {
        phoneNumber: user.phoneNumber,
        password: user.password,
        name: user.name,
        email: user.email,
      };

      if (onLoginSuccess) {
        onLoginSuccess(loginUser);
      }

      setStep('success');
      setTimeout(() => {
        onClose();
        setStep('credentials');
        resetForm();
      }, 2000);
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPhoneNumber('');
    setPassword('');
    setError('');
    setShowPassword(false);
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center"
        onClick={onClose}
      >
        <div
          className="bg-gray-900 w-full max-w-sm rounded-t-2xl p-4 max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">
              {step === 'credentials' && 'Login'}
              {step === 'success' && 'Success!'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mb-3 p-2 bg-red-900/30 border border-red-700 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-red-200 text-xs">{error}</p>
            </div>
          )}

          {step === 'credentials' ? (
            <>
              <p className="text-gray-400 text-xs mb-4">
                Enter your phone and password to login
              </p>

              <div className="mb-3">
                <label className="text-white font-semibold text-xs mb-1 block">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+255712345678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500"
                />
                <p className="text-gray-500 text-xs mt-1">
                  +255 or 0 followed by 9 digits
                </p>
              </div>

              <div className="mb-4">
                <label className="text-white font-semibold text-xs mb-1 block">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 pr-9 text-sm focus:outline-none focus:border-green-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <Button
                onClick={handleLogin}
                disabled={phoneNumber.length < 10 || password.length < 6 || loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 text-sm py-2"
              >
                {loading ? 'Logging in...' : 'Login'}
              </Button>

              <p className="text-gray-500 text-xs text-center mt-3">
                New user?{' '}
                <button
                  onClick={() => {
                    onClose();
                    if (onRegisterClick) onRegisterClick();
                  }}
                  className="text-green-500 hover:text-green-400 font-semibold transition"
                >
                  Create account
                </button>
              </p>
            </>
          ) : step === 'success' ? (
            <div className="text-center py-6">
              <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-3" />
              <h3 className="text-white font-bold mb-1 text-sm">Login Successful!</h3>
              <p className="text-gray-400 text-xs">Welcome back!</p>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
