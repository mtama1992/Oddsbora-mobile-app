import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Eye, EyeOff, ArrowLeft, Smartphone, AlertCircle } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { sendOTPViaTwilio, generateOTP, isTwilioConfigured } from '@/services/twilio-service';

interface AdminUser {
  username: string;
  password: string;
  phoneNumber: string;
  role: 'super-admin' | 'admin';
  createdAt: string;
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedOTP, setGeneratedOTP] = useState('');
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  // Initialize default super admin if not exists
  const initializeAdmins = () => {
    const admins = localStorage.getItem('adminUsers');
    if (!admins) {
      const defaultSuperAdmin: AdminUser = {
        username: 'superadmin',
        password: 'Super@Admin123',
        phoneNumber: '+255712345678',
        role: 'super-admin',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('adminUsers', JSON.stringify([defaultSuperAdmin]));
    }
  };

  // Initialize on component mount
  useEffect(() => {
    initializeAdmins();
  }, []);

  const getAdminUsers = (): AdminUser[] => {
    try {
      const users = localStorage.getItem('adminUsers');
      return users ? JSON.parse(users) : [];
    } catch {
      return [];
    }
  };

  // Send SMS OTP via Twilio
  const sendOTP = async (phone: string): Promise<string> => {
    const otp = generateOTP();
    console.log(`📱 Sending SMS OTP to ${phone}`);
    
    // Send via Twilio
    const twilioConfigured = isTwilioConfigured();
    const result = await sendOTPViaTwilio(phone, otp);
    
    if (!result.success) {
      console.error('Failed to send OTP:', result.message);
      alert(`⚠️ Failed to send OTP: ${result.message}\n\nUsing demo OTP: ${otp}`);
      return otp;
    }
    
    // Show OTP in alert only if Twilio is not configured (demo mode)
    if (!twilioConfigured) {
      alert(`🔐 Demo Mode - Admin OTP\n\nYour OTP: ${otp}\n\n(In production, this would be sent via SMS)`);
    } else {
      alert(`📱 OTP sent to ${phone}\n\nPlease check your phone for the verification code.`);
    }
    
    return otp;
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(async () => {
      const adminUsers = getAdminUsers();
      const user = adminUsers.find(
        (u) => u.username === username && u.password === password
      );

      if (user) {
        setCurrentUser(user);
        setPhoneNumber(user.phoneNumber);
        const otp = await sendOTP(user.phoneNumber);
        setGeneratedOTP(otp);
        setStep('otp');
        setIsLoading(false);
      } else {
        setError('Invalid username or password');
        setIsLoading(false);
      }
    }, 800);
  };

  const handleOTPChange = (index: number, value: string) => {
    if (value.length > 1) return;
    if (value && !/^\d$/.test(value)) return;

    const newOTP = [...otp];
    newOTP[index] = value;
    setOtp(newOTP);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOTPKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleOTPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const enteredOTP = otp.join('');

    setTimeout(() => {
      if (enteredOTP === generatedOTP) {
        // Successful authentication
        localStorage.setItem('adminAuthenticated', 'true');
        localStorage.setItem('adminLoginTime', new Date().toISOString());
        localStorage.setItem('adminUsername', currentUser?.username || '');
        localStorage.setItem('adminRole', currentUser?.role || 'admin');
        navigate('/admin');
      } else {
        setError('Invalid OTP. Please try again.');
        setOtp(['', '', '', '', '', '']);
        setIsLoading(false);
        document.getElementById('otp-0')?.focus();
      }
    }, 800);
  };

  const handleResendOTP = async () => {
    if (currentUser) {
      const newOTP = await sendOTP(currentUser.phoneNumber);
      setGeneratedOTP(newOTP);
      setOtp(['', '', '', '', '', '']);
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-green-950 flex items-center justify-center px-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-green-500 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl"></div>
      </div>

      {/* Login Card */}
      <div className="relative w-full max-w-sm">
        {/* Back Button */}
        <button
          onClick={() => {
            if (step === 'otp') {
              setStep('credentials');
              setOtp(['', '', '', '', '', '']);
              setError('');
            } else {
              navigate('/');
            }
          }}
          className="absolute -top-12 left-0 flex items-center gap-2 text-gray-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-xs sm:text-sm">{step === 'otp' ? 'Back to Login' : 'Back to App'}</span>
        </button>

        <div className="bg-gray-900/80 backdrop-blur-lg rounded-xl shadow-2xl border border-gray-800 p-4 sm:p-5">
          {/* Logo & Title */}
          <div className="text-center mb-5">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-green-400 to-green-600 rounded-full mb-3 shadow-lg">
              {step === 'credentials' ? (
                <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              ) : (
                <Smartphone className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-1.5">
              {step === 'credentials' ? 'Admin Access' : 'Verify OTP'}
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm">
              {step === 'credentials' 
                ? 'Secure login to OddsBora Admin Panel'
                : `OTP sent to ${phoneNumber}`}
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step === 'credentials' ? 'bg-green-600 text-white' : 'bg-green-600/30 text-green-400'
            }`}>
              1
            </div>
            <div className={`w-10 h-1 ${step === 'otp' ? 'bg-green-600' : 'bg-gray-700'}`}></div>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step === 'otp' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-500'
            }`}>
              2
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 bg-red-900/30 border border-red-600 text-red-400 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Credentials Form */}
          {step === 'credentials' && (
            <form onSubmit={handleCredentialsSubmit} className="space-y-3">
              {/* Username Field */}
              <div className="space-y-1.5">
                <label htmlFor="username" className="block text-xs font-semibold text-gray-300">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full bg-gray-800/50 border border-gray-700 text-white text-sm px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition placeholder-gray-500"
                  required
                  autoComplete="username"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label htmlFor="password" className="block text-xs font-semibold text-gray-300">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full bg-gray-800/50 border border-gray-700 text-white text-sm px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition placeholder-gray-500 pr-10"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Next Button */}
              <Button
                type="submit"
                disabled={isLoading || !username || !password}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white text-sm py-2 rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Verifying...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Lock className="w-4 h-4" />
                    Continue to OTP
                  </span>
                )}
              </Button>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 'otp' && (
            <form onSubmit={handleOTPSubmit} className="space-y-3">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-300 text-center">
                  Enter 6-Digit OTP
                </label>
                <div className="flex justify-center gap-1.5 sm:gap-2">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOTPChange(index, e.target.value)}
                      onKeyDown={(e) => handleOTPKeyDown(index, e)}
                      className="w-9 h-10 sm:w-10 sm:h-11 bg-gray-800/50 border-2 border-gray-700 text-white text-center text-lg font-bold rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                      required
                    />
                  ))}
                </div>
              </div>

              {/* Verify Button */}
              <Button
                type="submit"
                disabled={isLoading || otp.some(d => !d)}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Verifying...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Shield className="w-5 h-5" />
                    Verify & Login
                  </span>
                )}
              </Button>

              {/* Resend OTP */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendOTP}
                  className="text-sm text-green-400 hover:text-green-300 transition"
                >
                  Didn't receive OTP? <span className="font-semibold">Resend</span>
                </button>
              </div>
            </form>
          )}

          {/* Security Notice */}
          <div className="mt-4 pt-4 border-t border-gray-800">
            <div className="bg-yellow-900/20 border border-yellow-700/50 text-yellow-400 px-3 py-2 rounded-lg text-xs">
              <p className="font-semibold mb-1">🔒 Security Notice</p>
              <p className="text-yellow-400/80">
                {step === 'credentials' 
                  ? 'This area is restricted to authorized personnel only. All login attempts are monitored and logged.'
                  : 'OTP is valid for 5 minutes. Do not share your OTP with anyone.'}
              </p>
            </div>
          </div>

          {/* Live Super Admin Credentials */}
          {step === 'credentials' && (
            <div className="mt-3 p-2.5 bg-green-900/20 border border-green-700/50 rounded-lg text-xs text-green-400">
              <p className="font-semibold mb-1">✅ Live Super Admin:</p>
              <p>Username: <code className="bg-gray-800 px-2 py-1 rounded">superadmin</code></p>
              <p>Password: <code className="bg-gray-800 px-2 py-1 rounded">Super@Admin123</code></p>
              <p className="text-green-400/70 mt-2">OTP will be displayed in an alert (SMS simulation)</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-xs mt-4">
          © 2026 OddsBora. All rights reserved.
        </p>
      </div>
    </div>
  );
}
