import { useState, useEffect } from 'react';
import { Header } from '@/app/components/header';
import { BottomNavigation } from '@/app/components/bottom-navigation';
import { AdvertisementBanner } from '@/app/components/advertisement-banner';
import { PredictionMarket } from '@/app/components/prediction-market';
import { AffiliateBettingSites } from '@/app/components/affiliate-betting-sites';
import { Footer } from '@/app/components/footer';
import { PaymentModal } from '@/app/components/payment-modal';
import { AuthModalSupabase } from '@/app/components/auth-modal-supabase';
import { ChatModal } from '@/app/components/chat-modal';
import { StatsBar } from '@/app/components/stats-bar';
import { useAuth } from '@/hooks/useAuth';
import { Gift, X, MessageSquare } from 'lucide-react';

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
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [selectedPredictionId, setSelectedPredictionId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedCategoryPredictions, setSelectedCategoryPredictions] = useState<any[]>([]);
  const [userTips, setUserTips] = useState<UserTip[]>([]);
  const [freePredictions, setFreePredictions] = useState<Prediction[]>([]);
  const [adminReplies, setAdminReplies] = useState<any[]>([]);
  const [unreadReplies, setUnreadReplies] = useState(0);
  const [showNotification, setShowNotification] = useState(false);

  // Use Supabase authentication
  const { user: loggedInUser, signOut } = useAuth();

  // Load free predictions on mount
  useEffect(() => {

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
        // Use phone from user_metadata or email as fallback
        const userIdentifier = loggedInUser.user_metadata?.phone || loggedInUser.phone || loggedInUser.email;
        const userReplies = allReplies.filter((r: any) => 
          r.userPhone === userIdentifier || r.userId === loggedInUser.id
        );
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

  const handleLogout = async () => {
    await signOut();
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

  const handleUnlockPrediction = (predictionId: number, categoryName: string, predictions: any[]) => {
    setSelectedPredictionId(predictionId);
    setSelectedCategory(categoryName);
    setSelectedCategoryPredictions(predictions);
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
        onLoginClick={() => {
          setAuthModalTab('login');
          setIsAuthModalOpen(true);
        }}
        onRegisterClick={() => {
          setAuthModalTab('register');
          setIsAuthModalOpen(true);
        }}
        onLogout={handleLogout}
      />

      {activeTab === 'home' && (
        <main className="px-3 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8">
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
        <main className="px-3 sm:px-4 py-4 sm:py-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6">My Tips</h2>
          {userTips.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400">No active tips yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {userTips.map((tip) => (
                <div key={tip.id} className="bg-white rounded-md overflow-hidden shadow-md">
                  {/* Header */}
                  <div className="bg-gradient-to-r from-gray-800 to-black p-2 flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-bold text-sm">{tip.category}</h3>
                      <p className="text-gray-300 text-[10px]">{tip.predictions.length} selections</p>
                    </div>
                    {tip.status !== 'pending' && (
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold ${
                        tip.status === 'active' ? 'bg-green-500 text-green-950' :
                        tip.status === 'won' ? 'bg-green-500 text-green-950' :
                        'bg-red-400 text-red-900'
                      }`}>
                        {tip.status.charAt(0).toUpperCase() + tip.status.slice(1)}
                      </span>
                    )}
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-100 border-b border-gray-300">
                        <tr>
                          <th className="text-left py-1 px-2 text-[9px] font-semibold text-gray-700">#</th>
                          <th className="text-left py-1 px-2 text-[9px] font-semibold text-gray-700">Match</th>
                          <th className="text-left py-1 px-2 text-[9px] font-semibold text-gray-700">Tip</th>
                          <th className="text-center py-1 px-2 text-[9px] font-semibold text-gray-700">Odds</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {tip.predictions.map((pred, idx) => (
                          <tr key={idx} className="hover:bg-gray-50 transition-colors">
                            <td className="py-1 px-2 text-[9px] text-gray-900 font-medium">{idx + 1}</td>
                            <td className="py-1 px-2 text-[9px] text-gray-900">{pred.teams}</td>
                            <td className="py-1 px-2 text-[9px] text-gray-900">{pred.predictionType}</td>
                            <td className="py-1 px-2 text-[9px] text-center text-gray-900 font-semibold">{pred.odds}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Footer */}
                  <div className="bg-gray-50 border-t border-gray-300 p-1.5 flex justify-between items-center">
                    <span className="text-gray-700 text-[10px] font-semibold">Total Odds:</span>
                    <span className="text-green-600 text-sm font-bold">{tip.totalOdds}x</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {activeTab === 'history' && (
        <main className="px-3 sm:px-4 py-4 sm:py-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6">Purchase History</h2>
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
                    {tip.status !== 'pending' && (
                      <span className={`text-xs font-semibold ${
                        tip.status === 'won' ? 'text-green-400' :
                        tip.status === 'lost' ? 'text-red-400' :
                        'text-yellow-400'
                      }`}>
                        {tip.status.charAt(0).toUpperCase() + tip.status.slice(1)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {activeTab === 'profile' && (
        <main className="px-3 sm:px-4 py-4 sm:py-6">
          {loggedInUser ? (
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6">My Profile</h2>
              
              {/* User Info Card */}
              <div className="bg-gray-800 rounded-lg p-3 border border-gray-700 space-y-2">
                <div>
                  <label className="text-gray-400 text-xs">Name</label>
                  <p className="text-white font-semibold text-xs">
                    {loggedInUser.user_metadata?.name || loggedInUser.email?.split('@')[0] || 'Not set'}
                  </p>
                </div>
                <div>
                  <label className="text-gray-400 text-xs">Phone Number</label>
                  <p className="text-white font-semibold text-xs">
                    {loggedInUser.user_metadata?.phone || loggedInUser.phone || 'Not set'}
                  </p>
                </div>
                <div>
                  <label className="text-gray-400 text-xs">Email</label>
                  <p className="text-white font-semibold text-xs">{loggedInUser.email || 'Not set'}</p>
                </div>
              </div>

              {/* Exclusive Offer */}
              <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-4 sm:p-6 border border-green-500">
                <div className="flex items-start gap-2 sm:gap-3">
                  <Gift className="w-6 h-6 sm:w-8 sm:h-8 text-white flex-shrink-0" />
                  <div>
                    <h3 className="text-white font-bold text-base sm:text-lg mb-1 sm:mb-2">Exclusive Member Offer!</h3>
                    <p className="text-green-100 text-xs sm:text-sm mb-2 sm:mb-3">
                      Get 50% OFF on your first premium prediction purchase. Use code: <span className="font-bold">MEMBER50</span>
                    </p>
                    <p className="text-green-100 text-[10px] sm:text-xs">
                      Valid for 7 days from signup. Don't miss out!
                    </p>
                  </div>
                </div>
              </div>

              {/* Message to Admin */}
              <div className="bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-700">
                <h3 className="text-white font-bold mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                  <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
                  Chat with Support
                </h3>
                <p className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4">
                  Have questions? Start a conversation with our support team.
                </p>
                <button
                  onClick={() => setIsChatModalOpen(true)}
                  className="w-full bg-green-600 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg text-sm sm:text-base font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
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
                onClick={() => {
                  setAuthModalTab('login');
                  setIsAuthModalOpen(true);
                }}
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
        categoryName={selectedCategory}
        categoryPredictions={selectedCategoryPredictions}
      />

      <ChatModal
        isOpen={isChatModalOpen}
        onClose={() => setIsChatModalOpen(false)}
        user={loggedInUser}
      />

      <AuthModalSupabase
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultTab={authModalTab}
      />
    </div>
  );
}