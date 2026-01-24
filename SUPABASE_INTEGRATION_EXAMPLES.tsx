/**
 * Integration Example: How to use Supabase Authentication in your App
 * 
 * This file demonstrates how to integrate the new Supabase authentication
 * into your existing OddsBora application.
 */

import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthModalSupabase } from '@/app/components/auth-modal-supabase';
import { AuthCallback } from '@/app/components/AuthCallback';
import { useAuth } from '@/hooks/useAuth';

// Example 1: Basic Integration in App.tsx
export function AppWithSupabaseAuth() {
  const { user, isAuthenticated, loading, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  if (loading) {
    return <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <p className="text-white">Loading...</p>
    </div>;
  }

  return (
    <div>
      {/* Header with Auth Button */}
      <header className="bg-gray-900 p-4">
        {isAuthenticated ? (
          <div className="flex items-center gap-4">
            <span className="text-white">
              Welcome, {user?.phone || user?.email}
            </span>
            <button
              onClick={() => signOut()}
              className="bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAuthModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg"
          >
            Sign In
          </button>
        )}
      </header>

      {/* Your app content */}
      <main>
        {/* ... */}
      </main>

      {/* Auth Modal */}
      <AuthModalSupabase
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={(user) => {
          console.log('User authenticated:', user);
          setShowAuthModal(false);
          // Handle post-login actions
        }}
      />
    </div>
  );
}

// Example 2: Protected Content
export function ProtectedContent() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="bg-gray-900 p-6 rounded-lg text-center">
        <p className="text-white mb-4">Please sign in to view premium predictions</p>
        <button className="bg-green-600 text-white px-6 py-2 rounded-lg">
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 p-6 rounded-lg">
      <h2 className="text-white text-xl font-bold mb-4">Premium Predictions</h2>
      <p className="text-gray-400">Welcome, {user?.phone || user?.email}!</p>
      {/* Premium content here */}
    </div>
  );
}

// Example 3: Router Setup with OAuth Callback
export function RouterWithAuth() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/predictions" element={<PredictionsPage />} />
        <Route path="/premium" element={<PremiumPage />} />
      </Routes>
    </BrowserRouter>
  );
}

// Example 4: Replace existing auth in your current App.tsx
export function MigrateToSupabase() {
  /**
   * Step 1: Replace the import
   * 
   * OLD:
   * import { AuthModal } from '@/app/components/auth-modal';
   * 
   * NEW:
   * import { AuthModalSupabase } from '@/app/components/auth-modal-supabase';
   * import { useAuth } from '@/hooks/useAuth';
   */

  /**
   * Step 2: Replace user state management
   * 
   * OLD:
   * const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
   * 
   * useEffect(() => {
   *   const savedUser = localStorage.getItem('loggedInUser');
   *   if (savedUser) {
   *     setLoggedInUser(JSON.parse(savedUser));
   *   }
   * }, []);
   * 
   * NEW:
   * const { user, isAuthenticated, signOut } = useAuth();
   */

  /**
   * Step 3: Replace the AuthModal component
   * 
   * OLD:
   * <AuthModal
   *   isOpen={isAuthModalOpen}
   *   onClose={() => setIsAuthModalOpen(false)}
   *   onLoginSuccess={(user) => {
   *     setLoggedInUser(user);
   *     localStorage.setItem('loggedInUser', JSON.stringify(user));
   *   }}
   *   defaultTab={authModalTab}
   * />
   * 
   * NEW:
   * <AuthModalSupabase
   *   isOpen={isAuthModalOpen}
   *   onClose={() => setIsAuthModalOpen(false)}
   *   onLoginSuccess={(user) => {
   *     console.log('User authenticated:', user);
   *     // Supabase handles session management automatically
   *   }}
   * />
   */

  /**
   * Step 4: Update authentication checks
   * 
   * OLD:
   * if (!loggedInUser) {
   *   // Show login prompt
   * }
   * 
   * NEW:
   * if (!isAuthenticated) {
   *   // Show login prompt
   * }
   */

  /**
   * Step 5: Update sign out logic
   * 
   * OLD:
   * const handleLogout = () => {
   *   setLoggedInUser(null);
   *   localStorage.removeItem('loggedInUser');
   * };
   * 
   * NEW:
   * const handleLogout = async () => {
   *   await signOut();
   * };
   */

  /**
   * Step 6: Add OAuth callback route
   * 
   * Add this to your router:
   * <Route path="/auth/callback" element={<AuthCallback />} />
   */
}

// Example 5: User Profile with Supabase
export function UserProfile() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState('');

  const handleUpdateProfile = async () => {
    const result = await updateProfile({
      full_name: name,
    });

    if (result.success) {
      alert('Profile updated successfully!');
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  return (
    <div className="bg-gray-900 p-6 rounded-lg">
      <h2 className="text-white text-xl font-bold mb-4">Profile</h2>
      
      <div className="mb-4">
        <label className="text-white block mb-2">Phone</label>
        <input
          type="text"
          value={user?.phone || 'Not set'}
          disabled
          className="w-full bg-gray-800 text-gray-400 px-4 py-2 rounded-lg"
        />
      </div>

      <div className="mb-4">
        <label className="text-white block mb-2">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg"
        />
      </div>

      <button
        onClick={handleUpdateProfile}
        className="bg-green-600 text-white px-6 py-2 rounded-lg"
      >
        Update Profile
      </button>
    </div>
  );
}

// Example 6: Checking Authentication Before Actions
export function PremiumPredictionCard({ prediction }: any) {
  const { isAuthenticated } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleViewPrediction = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    // Show prediction details
    console.log('Viewing prediction:', prediction);
  };

  return (
    <>
      <div className="bg-gray-900 p-4 rounded-lg">
        <h3 className="text-white font-bold">{prediction.teams}</h3>
        <p className="text-gray-400">{prediction.predictionType}</p>
        
        <button
          onClick={handleViewPrediction}
          className="bg-green-600 text-white px-4 py-2 rounded-lg mt-4"
        >
          {isAuthenticated ? 'View Prediction' : 'Sign In to View'}
        </button>
      </div>

      <AuthModalSupabase
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={() => {
          setShowAuthModal(false);
          handleViewPrediction();
        }}
      />
    </>
  );
}

// Example 7: Listen to Auth Events
export function AuthEventListener() {
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('User signed in:', user);
      // Track analytics, load user data, etc.
      
      // Example: Load user-specific data
      loadUserData(user.id);
    } else {
      console.log('User signed out');
      // Clear user data, redirect, etc.
    }
  }, [isAuthenticated, user]);

  return null;
}

function loadUserData(userId: string) {
  // Load user-specific predictions, history, etc.
  console.log('Loading data for user:', userId);
}

// Placeholder components
function HomePage() { return <div>Home</div>; }
function PredictionsPage() { return <div>Predictions</div>; }
function PremiumPage() { return <div>Premium</div>; }
