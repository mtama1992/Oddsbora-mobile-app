import { useState, useEffect } from 'react';
import { Header } from '@/app/components/header';
import { BottomNavigation } from '@/app/components/bottom-navigation';
import { AdvertisementBanner } from '@/app/components/advertisement-banner';
import { PredictionMarket } from '@/app/components/prediction-market';
import { AffiliateBettingSites } from '@/app/components/affiliate-betting-sites';
import { Footer } from '@/app/components/footer';
import { PaymentModal } from '@/app/components/payment-modal';
import { LoginModal } from '@/app/components/login-modal';
import { RegisterModal } from '@/app/components/register-modal';
import { ChatModal } from '@/app/components/chat-modal';
import { StatsBar } from '@/app/components/stats-bar';
import AdminPage from '@/app/admin/AdminPage';
import { Gift, Send, Lock, X, MessageSquare } from 'lucide-react';

interface User {
  phoneNumber: string;
  name?: string;
  email?: string;
}

interface Prediction {
  id: number;
  teams: string;
  odds: string;
  predictionType: string;
  matchTime: string;
  confidence: 'High' | 'Medium' | 'Low';
  category: string;
  isFree: boolean;
}

interface UserTip {
  id: string;
  predictions: Array<{
    id: number;
    predictionType: string;
    odds: string;
    teams?: string;
    category: string;
  }>;
  totalOdds: string;
  category: string;
  dateSubmitted: Date;
  status: 'active' | 'won' | 'lost' | 'pending';
}

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [selectedPredictionId, setSelectedPredictionId] = useState<number | null>(null);
  const [userTips, setUserTips] = useState<UserTip[]>([]);
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
  const [messageToAdmin, setMessageToAdmin] = useState('');
  const [messageSent, setMessageSent] = useState(false);
  const [freePredictions, setFreePredictions] = useState<Prediction[]>([]);
  const [adminReplies, setAdminReplies] = useState<any[]>([]);
  const [unreadReplies, setUnreadReplies] = useState(0);
  const [showNotification, setShowNotification] = useState(false);

  // Check for logged-in user on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('loggedInUser');
    if (savedUser) {
      setLoggedInUser(JSON.parse(savedUser));
    }

    // Load free predictions from admin predictions
    const loadFreePredictions = () => {
      try {
        const adminPredictions = JSON.parse(localStorage.getItem('adminPredictions') || '[]');
        const free = adminPredictions
          .filter((p: any) => p.isFree)
          .map((p: any, idx: number) => ({
            id: Number(p?.id) || Date.now() + idx,
            teams: String(p?.teams || ''),
            odds: String(p?.odds || '1.00'),
            predictionType: String(p?.predictionType || 'Tip'),
            matchTime: String(p?.matchTime || ''),
            confidence: (p?.confidence === 'High' || p?.confidence === 'Medium' || p?.confidence === 'Low') 
              ? p.confidence : 'Medium',
            category: String(p?.category || 'Free Predictions'),
            isFree: true,
          }));
        setFreePredictions(free);
      } catch {
        setFreePredictions([]);
      }
    };

    loadFreePredictions();

    // Listen for storage changes to update free predictions
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === 'adminPredictions') {
        loadFreePredictions();
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Check for admin replies when user is logged in
  useEffect(() => {
    if (!loggedInUser) {
      setAdminReplies([]);
      setUnreadReplies(0);
      return;
    }

    const loadAdminReplies = () => {
      try {
        const allReplies = JSON.parse(localStorage.getItem('adminReplies') || '[]');
        const userReplies = allReplies.filter((r: any) => r.userPhone === loggedInUser.phoneNumber);
        setAdminReplies(userReplies);

        // Check for unread replies
        const readReplies = JSON.parse(localStorage.getItem('readReplies') || '[]');
        const unread = userReplies.filter((r: any) => !readReplies.includes(r.id));
        setUnreadReplies(unread.length);

        // Show notification if there are unread replies
        if (unread.length > 0) {
          setShowNotification(true);
        }
      } catch {
        setAdminReplies([]);
      }
    };

    loadAdminReplies();

    // Poll for new replies every 10 seconds
    const interval = setInterval(loadAdminReplies, 10000);

    // Listen for storage changes
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === 'adminReplies') {
        loadAdminReplies();
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
    };
  }, [loggedInUser]);

  const handleLoginSuccess = (user: User) => {
    setLoggedInUser(user);
    localStorage.setItem('loggedInUser', JSON.stringify(user));
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    localStorage.removeItem('loggedInUser');
    setActiveTab('home');
    setAdminReplies([]);
    setUnreadReplies(0);
    setShowNotification(false);
  };

  const handleMarkReplyAsRead = (replyId: string) => {
    const readReplies = JSON.parse(localStorage.getItem('readReplies') || '[]');
    if (!readReplies.includes(replyId)) {
      readReplies.push(replyId);
      localStorage.setItem('readReplies', JSON.stringify(readReplies));
      setUnreadReplies((prev) => Math.max(0, prev - 1));
    }
  };

  const handleDeleteReply = (replyId: string) => {
    const allReplies = JSON.parse(localStorage.getItem('adminReplies') || '[]');
    const filtered = allReplies.filter((r: any) => r.id !== replyId);
    localStorage.setItem('adminReplies', JSON.stringify(filtered));
    setAdminReplies((prev) => prev.filter((r) => r.id !== replyId));
  };

  const handleSendMessageToAdmin = () => {
    if (!messageToAdmin.trim() || !loggedInUser) return;

    const message = {
      id: Date.now().toString(),
      userName: loggedInUser.name || 'User',
      userPhone: loggedInUser.phoneNumber,
      message: messageToAdmin,
      timestamp: new Date().toISOString(),
      read: false,
    };

    // Save to localStorage for admin to read
    const existingMessages = JSON.parse(localStorage.getItem('userMessages') || '[]');
    existingMessages.push(message);
    localStorage.setItem('userMessages', JSON.stringify(existingMessages));

    setMessageToAdmin('');
    setMessageSent(true);
    setTimeout(() => setMessageSent(false), 3000);
  };

  const handleUnlockPrediction = (predictionId: number) => {
    setSelectedPredictionId(predictionId);
    setIsPaymentModalOpen(true);
  };

  const handleAddTip = (predictions: any[], totalOdds: string, category: string) => {
    const newTip: UserTip = {
      id: Date.now().toString(),
      predictions,
      totalOdds,
      category,
      dateSubmitted: new Date(),
      status: 'pending',
    };
    setUserTips([...userTips, newTip]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-black pb-20 max-w-md mx-auto relative">
      {/* Notification Banner */}
      {showNotification && unreadReplies > 0 && loggedInUser && (
        <div className="fixed top-16 left-0 right-0 z-40 mx-auto max-w-md px-4">
          <div className="bg-green-600 text-white p-3 rounded-lg shadow-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-white text-green-600 rounded-full w-6 h-6 flex items-center justify-center font-bold text-sm">
                {unreadReplies}
              </div>
              <p className="text-sm font-semibold">You have {unreadReplies} new message{unreadReplies > 1 ? 's' : ''} from admin!</p>
            </div>
            <button
              onClick={() => setShowNotification(false)}
              className="text-white hover:text-gray-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <Header 
        loggedInUser={loggedInUser}
        onLoginClick={() => setIsLoginModalOpen(true)}
        onRegisterClick={() => setIsRegisterModalOpen(true)}
        onAdminClick={() => setIsAdminOpen(true)}
        onLogout={handleLogout}
      />

      {/* Admin Page */}
      {isAdminOpen ? (
        <main className="px-0 py-0">
          <AdminPage />
          <div className="px-4 pb-4">
            <button
              onClick={() => setIsAdminOpen(false)}
              className="mt-4 bg-gray-800 border border-gray-700 text-white px-4 py-2 rounded-lg text-sm"
            >
              Back to App
            </button>
          </div>
        </main>
      ) : activeTab === 'home' && (
        <main className="px-4 py-6 space-y-8">
          {/* Stats Bar */}
          <section>
            <StatsBar />
          </section>

          {/* Section 1: Advertisement Banner */}
          <section>
            <AdvertisementBanner />
          </section>

          {/* Section 2: Prediction Market */}
          <section>
            <PredictionMarket onUnlockPrediction={handleUnlockPrediction} onAddTip={handleAddTip} />
          </section>

          {/* Section 3: Affiliate Betting Sites */}
          <section>
            <AffiliateBettingSites />
          </section>

          {/* Section 4: Footer */}
          <Footer />
        </main>
      )}

      {activeTab === 'predictions' && (
        <main className="px-4 py-6">
          <h2 className="text-2xl font-bold text-white mb-6">My Tips</h2>
          {userTips.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400">No active tips yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {userTips.map((tip) => (
                <div key={tip.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-white font-bold">{tip.category}</h3>
                      <p className="text-gray-400 text-sm">{tip.predictions.length} selections</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      tip.status === 'pending' ? 'bg-yellow-600 text-white' :
                      tip.status === 'active' ? 'bg-blue-600 text-white' :
                      tip.status === 'won' ? 'bg-green-600 text-white' :
                      'bg-red-600 text-white'
                    }`}>
                      {tip.status.charAt(0).toUpperCase() + tip.status.slice(1)}
                    </span>
                  </div>
                  <div className="bg-gray-900 rounded p-2 mb-3">
                    {tip.predictions.map((pred, idx) => (
                      <div key={idx} className="text-xs text-gray-300 py-1">
                        {idx + 1}. {pred.predictionType} @ {pred.odds}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-xs">Total Odds:</span>
                    <span className="text-white font-bold">{tip.totalOdds}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {activeTab === 'history' && (
        <main className="px-4 py-6">
          <h2 className="text-2xl font-bold text-white mb-6">Purchase History</h2>
          {userTips.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400">No purchase history yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {userTips.map((tip) => (
                <div key={tip.id} className="bg-gray-800 rounded-lg p-3 border border-gray-700 flex justify-between items-center">
                  <div className="flex-1">
                    <h4 className="text-white font-semibold text-sm">{tip.category}</h4>
                    <p className="text-gray-400 text-xs">
                      {tip.dateSubmitted.toLocaleDateString()} - {tip.predictions.length} selections
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">{tip.totalOdds}x</p>
                    <span className={`text-xs font-semibold ${
                      tip.status === 'won' ? 'text-green-400' :
                      tip.status === 'lost' ? 'text-red-400' :
                      'text-yellow-400'
                    }`}>
                      {tip.status.charAt(0).toUpperCase() + tip.status.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {activeTab === 'profile' && (
        <main className="px-4 py-6">
          {loggedInUser ? (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white mb-6">My Profile</h2>
              
              {/* User Info Card */}
              <div className="bg-gray-800 rounded-lg p-3 border border-gray-700 space-y-2">
                <div>
                  <label className="text-gray-400 text-xs">Name</label>
                  <p className="text-white font-semibold text-xs">{loggedInUser.name || 'Not set'}</p>
                </div>
                <div>
                  <label className="text-gray-400 text-xs">Phone Number</label>
                  <p className="text-white font-semibold text-xs">{loggedInUser.phoneNumber}</p>
                </div>
                <div>
                  <label className="text-gray-400 text-xs">Email</label>
                  <p className="text-white font-semibold text-xs">{loggedInUser.email || 'Not set'}</p>
                </div>
              </div>

              {/* Exclusive Offer */}
              <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 border border-green-500">
                <div className="flex items-start gap-3">
                  <Gift className="w-8 h-8 text-white flex-shrink-0" />
                  <div>
                    <h3 className="text-white font-bold text-lg mb-2">Exclusive Member Offer!</h3>
                    <p className="text-green-100 text-sm mb-3">
                      Get 50% OFF on your first premium prediction purchase. Use code: <span className="font-bold">MEMBER50</span>
                    </p>
                    <p className="text-green-100 text-xs">
                      Valid for 7 days from signup. Don't miss out!
                    </p>
                  </div>
                </div>
              </div>

              {/* Message to Admin */}
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Chat with Support
                </h3>
                <p className="text-gray-400 text-sm mb-4">
                  Have questions? Start a conversation with our support team.
                </p>
                <button
                  onClick={() => setIsChatModalOpen(true)}
                  className="w-full bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-5 h-5" />
                  Open Chat
                </button>
              </div>

              {/* Admin Replies */}
              {adminReplies.length > 0 && (
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-bold flex items-center gap-2">
                      Admin Messages
                    </h3>
                    {unreadReplies > 0 && (
                      <span className="bg-red-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                        {unreadReplies} new
                      </span>
                    )}
                  </div>
                  <div className="space-y-3">
                    {adminReplies.map((reply) => {
                      const readReplies = JSON.parse(localStorage.getItem('readReplies') || '[]');
                      const isRead = readReplies.includes(reply.id);
                      
                      return (
                        <div
                          key={reply.id}
                          className={`bg-gray-900 rounded-lg p-4 border ${isRead ? 'border-gray-700' : 'border-blue-600'}`}
                          onClick={() => !isRead && handleMarkReplyAsRead(reply.id)}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-gray-400 text-xs">
                              {new Date(reply.timestamp).toLocaleString()}
                            </p>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteReply(reply.id);
                              }}
                              className="text-red-500 hover:text-red-400"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="bg-gray-800 rounded p-2 mb-2">
                            <p className="text-gray-400 text-xs mb-1">Your message:</p>
                            <p className="text-gray-300 text-xs">{reply.originalMessage}</p>
                          </div>
                          <div className="bg-blue-900/30 rounded p-2">
                            <p className="text-blue-400 text-xs mb-1 font-semibold">Admin replied:</p>
                            <p className="text-white text-sm">{reply.reply}</p>
                          </div>
                          {!isRead && (
                            <p className="text-blue-400 text-xs mt-2 font-semibold">● New message</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Free Predictions Access */}
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                <h3 className="text-white font-bold mb-4">Your Free Predictions</h3>
                {freePredictions.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-8">
                    No free predictions available at the moment. Check back later!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {freePredictions.map((prediction) => (
                      <div
                        key={prediction.id}
                        className="bg-gray-900 rounded-lg p-4 border border-gray-700"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h4 className="text-white font-semibold text-sm mb-1">{prediction.teams}</h4>
                            <span className="inline-block text-xs px-2 py-1 rounded bg-blue-600 text-white">
                              {prediction.category}
                            </span>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded font-semibold ml-2 ${
                            prediction.confidence === 'High' ? 'bg-green-600 text-white' :
                            prediction.confidence === 'Medium' ? 'bg-yellow-600 text-white' :
                            'bg-gray-600 text-white'
                          }`}>
                            {prediction.confidence}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-sm mt-3">
                          <div>
                            <p className="text-gray-400 text-xs">{prediction.predictionType}</p>
                            <p className="text-gray-500 text-xs">{prediction.matchTime}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-white font-bold text-lg">{prediction.odds}</p>
                            <p className="text-gray-400 text-xs">odds</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="w-full bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="text-center py-20">
              <h2 className="text-2xl font-bold text-white mb-2">Profile</h2>
              <p className="text-gray-400 mb-4">Please login to view your profile</p>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
              >
                Login / Register
              </button>
            </div>
          )}
        </main>
      )}

      {/* Bottom Navigation */}
      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Modals */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        predictionId={selectedPredictionId || 0}
      />

      <ChatModal
        isOpen={isChatModalOpen}
        onClose={() => setIsChatModalOpen(false)}
        user={loggedInUser}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onRegisterClick={() => {
          setIsLoginModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
      />

      <RegisterModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
      />
    </div>
  );
}