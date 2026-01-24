import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/supabase';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';

/**
 * OAuth Callback Handler Component
 * This component handles the redirect after Google/Apple OAuth authentication
 * Place this at the /auth/callback route
 */
export function AuthCallback() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processing authentication...');

  useEffect(() => {
    handleAuthCallback();
  }, []);

  const handleAuthCallback = async () => {
    try {
      // Get the session from the URL hash
      const { data, error } = await authService.getSession();

      if (error) {
        throw error;
      }

      if (data?.session) {
        setStatus('success');
        setMessage('Authentication successful! Redirecting...');
        
        // Store user data if needed
        const user = data.session.user;
        console.log('Authenticated user:', user);

        // Redirect to home page after 1.5 seconds
        setTimeout(() => {
          navigate('/', { replace: true });
        }, 1500);
      } else {
        throw new Error('No session found');
      }
    } catch (err: any) {
      console.error('Auth callback error:', err);
      setStatus('error');
      setMessage(err.message || 'Authentication failed. Please try again.');
      
      // Redirect back to home after 3 seconds
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full text-center">
        {status === 'loading' && (
          <>
            <Loader2 className="w-16 h-16 text-green-500 animate-spin mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Authenticating...</h2>
            <p className="text-gray-400">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Success!</h2>
            <p className="text-gray-400">{message}</p>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Authentication Failed</h2>
            <p className="text-gray-400 mb-4">{message}</p>
            <button
              onClick={() => navigate('/', { replace: true })}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition"
            >
              Return to Home
            </button>
          </>
        )}
      </div>
    </div>
  );
}
