import { useEffect, useMemo, useState } from 'react';
import { Bell, MessageSquare, Plus, Send, Trash2 } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

type Confidence = 'High' | 'Medium' | 'Low';

export interface AdminPrediction {
  id: string;
  teams: string;
  odds: string;
  predictionType: string;
  matchTime: string;
  confidence: Confidence;
  category: string;
  isFree: boolean;
  bettingPartnerLinks: { name: string; url: string }[];
  createdAt: string;
}

export interface UserMessage {
  id: string;
  userName: string;
  userPhone: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface AdminBettingPartner {
  id: string;
  name: string;
  url: string;
  logo?: string;
  bannerImage?: string;
  appLink?: string;
}

export interface AdminAdBanner {
  id: string;
  title: string;
  image: string;
  link: string;
  active: boolean;
}

export interface AdminCategory {
  id: string;
  name: string;
  isLocked: boolean;
  color?: string;
  teams?: { id: string; name: string; odds?: string; predictionType?: string; matchTime?: string }[];
}

export interface PurchaseRecord {
  id: string;
  predictionId?: number;
  category?: string;
  amount: number;
  method: string;
  phone: string;
  timestamp: string;
}

const STORAGE_KEYS = {
  predictions: 'adminPredictions',
  messages: 'userMessages',
  notifications: 'adminNotifications',
  partners: 'bettingPartners',
  ads: 'ads',
  categories: 'adminCategories',
  purchases: 'purchases',
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'predictions' | 'messages' | 'notifications' | 'partners' | 'ads' | 'chat' | 'finance'>('predictions');
  const [predictions, setPredictions] = useState<AdminPrediction[]>([]);
  const [messages, setMessages] = useState<UserMessage[]>([]);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [partners, setPartners] = useState<AdminBettingPartner[]>([]);
  const [ads, setAds] = useState<AdminAdBanner[]>([]);
  const [adminCategories, setAdminCategories] = useState<AdminCategory[]>([]);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [selectedChatUser, setSelectedChatUser] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');

  const [formData, setFormData] = useState({
    teams: '',
    odds: '',
    predictionType: '',
    matchTime: '',
    confidence: 'High' as Confidence,
    category: '',
    isFree: false,
    bettingPartnerLinks: [{ name: '', url: '' }],
  });
  const [replyMessage, setReplyMessage] = useState('');
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);

  // Load persisted data
  useEffect(() => {
    try {
      const storedPreds = JSON.parse(localStorage.getItem(STORAGE_KEYS.predictions) || '[]');
      const storedMsgs = JSON.parse(localStorage.getItem(STORAGE_KEYS.messages) || '[]');
      const storedNotifs = JSON.parse(localStorage.getItem(STORAGE_KEYS.notifications) || '[]');
      const storedPartners = JSON.parse(localStorage.getItem(STORAGE_KEYS.partners) || '[]');
      const storedAds = JSON.parse(localStorage.getItem(STORAGE_KEYS.ads) || '[]');
      const storedCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.categories) || '[]');
      const storedPurchases = JSON.parse(localStorage.getItem(STORAGE_KEYS.purchases) || '[]');
      const storedChats = JSON.parse(localStorage.getItem('chatMessages') || '[]');
      setPredictions(storedPreds);
      setMessages(storedMsgs);
      setNotifications(storedNotifs);
      setPartners(storedPartners);
      setAds(storedAds);
      setAdminCategories(storedCats);
      setPurchases(storedPurchases);
      setChatMessages(storedChats);
    } catch {}
  }, []);

  // Auto-refresh chat messages
  useEffect(() => {
    const interval = setInterval(() => {
      try {
        const storedChats = JSON.parse(localStorage.getItem('chatMessages') || '[]');
        setChatMessages(storedChats);
      } catch {}
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Persist on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.predictions, JSON.stringify(predictions));
    // Notify other components in the same tab to refresh predictions
    try {
      window.dispatchEvent(new Event('adminPredictionsUpdated'));
    } catch {}
  }, [predictions]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
  }, [messages]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);
  useEffect(() => {
    const reloadPurchases = () => {
      try {
        const storedPurchases = JSON.parse(localStorage.getItem(STORAGE_KEYS.purchases) || '[]');
        setPurchases(storedPurchases);
      } catch {}
    };
    const handler = () => reloadPurchases();
    window.addEventListener('purchasesUpdated', handler as EventListener);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('purchasesUpdated', handler as EventListener);
      window.removeEventListener('storage', handler);
    };
  }, []);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.partners, JSON.stringify(partners));
    try {
      window.dispatchEvent(new Event('adminPartnersUpdated'));
    } catch {}
  }, [partners]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ads, JSON.stringify(ads));
    try {
      window.dispatchEvent(new Event('adminAdsUpdated'));
    } catch {}
  }, [ads]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(adminCategories));
    try {
      window.dispatchEvent(new Event('adminCategoriesUpdated'));
    } catch {}
  }, [adminCategories]);

  const bettingPartners = useMemo(
    () => [
      { name: 'Bet Pawa', url: 'https://www.betpawa.co.tz' },
      { name: 'Meridian Bet', url: 'https://www.meridianbet.co.tz' },
      { name: 'Betway', url: 'https://www.betway.co.tz' },
      { name: '888bet', url: 'https://www.888bet.co.tz' },
      { name: 'SportyBet', url: 'https://www.sportybet.co.tz' },
      { name: 'SportPesa', url: 'https://www.sportpesa.co.tz' },
      { name: 'Betalion', url: 'https://www.betalion.co.tz' },
      { name: 'Winner', url: 'https://www.winner.co.tz' },
    ],
    []
  );

  const baseCategories = ['Sure Odd', 'Over 2.5', 'Over 1.5', 'Premium', 'Admin Special'];
  const categories = useMemo(
    () => Array.from(new Set([...baseCategories, ...adminCategories.map((c) => c.name).filter(Boolean)])),
    [adminCategories]
  );

  const addNotification = (text: string) => setNotifications((n) => [text, ...n]);

  const handleAddPrediction = () => {
    if (!formData.teams || !formData.odds || !formData.predictionType || !formData.category) {
      alert('Please fill all required fields');
      return;
    }
    const newPred: AdminPrediction = {
      id: Date.now().toString(),
      ...formData,
      createdAt: new Date().toISOString(),
    };
    setPredictions((p) => [newPred, ...p]);
    addNotification(`New prediction added: ${formData.teams}`);
    setFormData({
      teams: '', odds: '', predictionType: '', matchTime: '', confidence: 'High', category: '', isFree: false,
      bettingPartnerLinks: [{ name: '', url: '' }],
    });
  };

  const handleDeletePrediction = (id: string) => {
    setPredictions((p) => p.filter((x) => x.id !== id));
  };

  const handleAddBettingLink = () => {
    setFormData((f) => ({ ...f, bettingPartnerLinks: [...f.bettingPartnerLinks, { name: '', url: '' }] }));
  };
  const handleRemoveBettingLink = (index: number) => {
    setFormData((f) => ({ ...f, bettingPartnerLinks: f.bettingPartnerLinks.filter((_, i) => i !== index) }));
  };
  const handleBettingLinkChange = (index: number, field: 'name' | 'url', value: string) => {
    setFormData((f) => {
      const links = [...f.bettingPartnerLinks];
      links[index] = { ...links[index], [field]: value } as any;
      return { ...f, bettingPartnerLinks: links };
    });
  };

  const handleSendReply = (messageId: string) => {
    if (!replyMessage.trim()) return;
    
    const message = messages.find((m) => m.id === messageId);
    if (!message) return;

    // Store admin reply in a separate collection for user to view
    const adminReply = {
      id: Date.now().toString(),
      messageId: messageId,
      userPhone: message.userPhone,
      userName: message.userName,
      originalMessage: message.message,
      reply: replyMessage,
      timestamp: new Date().toISOString(),
    };

    const existingReplies = JSON.parse(localStorage.getItem('adminReplies') || '[]');
    existingReplies.push(adminReply);
    localStorage.setItem('adminReplies', JSON.stringify(existingReplies));

    // Mark message as read
    setMessages((m) => m.map((x) => (x.id === messageId ? { ...x, read: true } : x)));
    
    addNotification(`Reply sent to ${message.userName}`);
    setReplyMessage('');
    setSelectedMessageId(null);
  };

  const handleSendChatMessage = () => {
    if (!chatInput.trim() || !selectedChatUser) return;

    const message = {
      id: Date.now().toString(),
      senderId: 'admin',
      senderName: 'Admin',
      message: chatInput,
      timestamp: new Date().toISOString(),
      isAdmin: true,
    };

    try {
      const allChats = JSON.parse(localStorage.getItem('chatMessages') || '[]');
      allChats.push(message);
      localStorage.setItem('chatMessages', JSON.stringify(allChats));

      // Store metadata
      localStorage.setItem(`chat_${message.id}`, JSON.stringify({
        recipientId: selectedChatUser,
      }));

      setChatMessages(allChats);
      setChatInput('');
    } catch (error) {
      console.error('Failed to send chat message:', error);
    }
  };

  // Get unique chat users
  const chatUsers = useMemo(() => {
    const users = new Map<string, any>();
    chatMessages.forEach((msg) => {
      if (!msg.isAdmin) {
        users.set(msg.senderId, {
          id: msg.senderId,
          name: msg.senderName,
          lastMessage: msg.message,
          timestamp: msg.timestamp,
        });
      }
    });
    return Array.from(users.values()).sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [chatMessages]);

  // Get messages for selected user
  const selectedUserMessages = useMemo(() => {
    if (!selectedChatUser) return [];
    return chatMessages
      .filter((msg) => {
        if (msg.isAdmin) {
          const msgData = JSON.parse(localStorage.getItem(`chat_${msg.id}`) || '{}');
          return msgData.recipientId === selectedChatUser;
        }
        return msg.senderId === selectedChatUser;
      })
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [chatMessages, selectedChatUser]);


  return (
    <div className="px-4 py-4 space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">Admin Panel</h2>
      </div>

      {/* SECTION 1: PREDICTIONS */}
      <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
        <h3 className="text-lg font-bold text-green-500 mb-4">Predictions</h3>
        <div className="space-y-4">
          {/* Add New Prediction Form */}
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <h4 className="text-white font-semibold mb-3">Add New Prediction</h4>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-white text-xs font-semibold mb-1 block">Teams</label>
                <input
                  type="text"
                  placeholder="Simba SC vs Yanga"
                  value={formData.teams}
                  onChange={(e) => setFormData({ ...formData, teams: e.target.value })}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded px-2 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-white text-xs font-semibold mb-1 block">Odds</label>
                <input
                  type="text"
                  placeholder="2.35"
                  value={formData.odds}
                  onChange={(e) => setFormData({ ...formData, odds: e.target.value })}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded px-2 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-white text-xs font-semibold mb-1 block">Prediction Type</label>
                <input
                  type="text"
                  placeholder="Over 2.5 Goals"
                  value={formData.predictionType}
                  onChange={(e) => setFormData({ ...formData, predictionType: e.target.value })}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded px-2 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-white text-xs font-semibold mb-1 block">Match Time</label>
                <input
                  type="time"
                  value={formData.matchTime}
                  onChange={(e) => setFormData({ ...formData, matchTime: e.target.value })}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded px-2 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-white text-xs font-semibold mb-1 block">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded px-2 py-2 text-sm"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-white text-xs font-semibold mb-1 block">Confidence</label>
                <select
                  value={formData.confidence}
                  onChange={(e) => setFormData({ ...formData, confidence: e.target.value as Confidence })}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded px-2 py-2 text-sm"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <label className="text-white text-xs font-semibold mb-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isFree}
                onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
                className="w-4 h-4"
              />
              Free Prediction
            </label>

            <Button onClick={handleAddPrediction} className="w-full bg-green-600 hover:bg-green-700 text-white text-sm py-2">
              <Plus size={16} className="mr-2" /> Add Prediction
            </Button>
          </div>

          {/* Betting Partner Links - Separate Section */}
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-white font-semibold">Betting Partner Links</h4>
              <button onClick={handleAddBettingLink} className="text-green-500 text-sm flex items-center gap-1">
                <Plus size={14} /> Add Link
              </button>
            </div>
            <div className="space-y-2">
              {formData.bettingPartnerLinks.map((link, i) => (
                <div key={i} className="flex gap-2">
                  <select
                    value={link.name}
                    onChange={(e) => handleBettingLinkChange(i, 'name', e.target.value)}
                    className="flex-1 bg-gray-700 text-white border border-gray-600 rounded px-2 py-1 text-sm"
                  >
                    <option value="">Select Partner</option>
                    {bettingPartners.map((bp) => (
                      <option key={bp.name} value={bp.name}>{bp.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={link.url}
                    onChange={(e) => handleBettingLinkChange(i, 'url', e.target.value)}
                    className="flex-1 bg-gray-700 text-white border border-gray-600 rounded px-2 py-1 text-sm"
                  />
                  {formData.bettingPartnerLinks.length > 1 && (
                    <button onClick={() => handleRemoveBettingLink(i)} className="text-red-500">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Existing Predictions List */}
          {predictions.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-white font-semibold text-sm">Active Predictions ({predictions.length})</h4>
              {predictions.map((p) => (
                <div key={p.id} className="bg-gray-800 rounded p-2 border border-gray-700 text-sm">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-white font-semibold">{p.teams}</p>
                      <p className="text-gray-400 text-xs">{p.predictionType} @ {p.odds}</p>
                    </div>
                    <button onClick={() => handleDeletePrediction(p.id)} className="text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3: MARKETING (Partners & Banners) */}
      <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
        <h3 className="text-lg font-bold text-yellow-500 mb-4">Marketing</h3>
        <div className="grid grid-cols-2 gap-4">
          {/* Partners */}
          <div className="space-y-3">
            <div className="bg-gray-800 rounded p-3 border border-gray-700">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-white font-semibold text-sm">Betting Partners</h4>
                <button onClick={() => setPartners((p) => [{ id: Date.now().toString(), name: '', url: '', logo: '', bannerImage: '', appLink: '' }, ...p])} className="text-green-500 text-sm flex items-center gap-1">
                  <Plus size={12} /> Add
                </button>
              </div>
              <div className="space-y-2">
                {partners.length === 0 && <p className="text-gray-400 text-xs">None</p>}
                {partners.map((bp, idx) => (
                  <div key={bp.id} className="grid grid-cols-3 gap-1 bg-gray-900 p-1 rounded border border-gray-700 text-xs">
                    <input className="bg-gray-800 text-white border border-gray-700 rounded px-1 py-0.5 text-xs" placeholder="Name" value={bp.name} onChange={(e) => setPartners((arr) => arr.map((x, i) => i === idx ? { ...x, name: e.target.value } : x))} />
                    <input className="bg-gray-800 text-white border border-gray-700 rounded px-1 py-0.5 text-xs" placeholder="URL" value={bp.url} onChange={(e) => setPartners((arr) => arr.map((x, i) => i === idx ? { ...x, url: e.target.value } : x))} />
                    <button onClick={() => setPartners((arr) => arr.filter((_, i) => i !== idx))} className="text-red-500"><Trash2 size={12} /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Banners */}
          <div className="space-y-3">
            <div className="bg-gray-800 rounded p-3 border border-gray-700">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-white font-semibold text-sm">Ad Banners</h4>
                <button onClick={() => setAds((a) => [{ id: Date.now().toString(), title: '', image: '', link: '', active: true }, ...a])} className="text-green-500 text-sm flex items-center gap-1">
                  <Plus size={12} /> Add
                </button>
              </div>
              <div className="space-y-2">
                {ads.length === 0 && <p className="text-gray-400 text-xs">None</p>}
                {ads.map((ad, idx) => (
                  <div key={ad.id} className="grid grid-cols-3 gap-1 bg-gray-900 p-1 rounded border border-gray-700 text-xs items-center">
                    <input className="bg-gray-800 text-white border border-gray-700 rounded px-1 py-0.5 text-xs" placeholder="Title" value={ad.title} onChange={(e) => setAds((arr) => arr.map((x, i) => i === idx ? { ...x, title: e.target.value } : x))} />
                    <input className="bg-gray-800 text-white border border-gray-700 rounded px-1 py-0.5 text-xs" placeholder="Image URL" value={ad.image} onChange={(e) => setAds((arr) => arr.map((x, i) => i === idx ? { ...x, image: e.target.value } : x))} />
                    <div className="flex items-center gap-1">
                      <label className="text-xs text-white flex items-center gap-1">
                        <input type="checkbox" checked={ad.active} onChange={(e) => setAds((arr) => arr.map((x, i) => i === idx ? { ...x, active: e.target.checked } : x))} />A
                      </label>
                      <button onClick={() => setAds((arr) => arr.filter((_, i) => i !== idx))} className="text-red-500"><Trash2 size={12} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: FINANCE & COMMUNICATIONS */}
      <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
        <h3 className="text-lg font-bold text-red-500 mb-4">Finance & Messages</h3>
        <div className="grid grid-cols-2 gap-4">
          {/* Live Chat */}
          <div className="space-y-3">
            <div className="bg-gray-800 rounded p-3 border border-gray-700">
              <h4 className="text-white font-semibold text-sm mb-2">Live Chat Support</h4>
              <div className="grid grid-cols-2 gap-2">
                {/* User List */}
                <div className="bg-gray-900 rounded p-2 border border-gray-700 max-h-96 overflow-y-auto">
                  <p className="text-gray-400 text-xs mb-2">Active Chats ({chatUsers.length})</p>
                  {chatUsers.length === 0 ? (
                    <p className="text-gray-500 text-xs">No conversations</p>
                  ) : (
                    <div className="space-y-1">
                      {chatUsers.map((user) => (
                        <div
                          key={user.id}
                          onClick={() => setSelectedChatUser(user.id)}
                          className={`p-2 rounded cursor-pointer text-xs ${
                            selectedChatUser === user.id
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                          }`}
                        >
                          <p className="font-semibold truncate">{user.name}</p>
                          <p className="text-xs opacity-75 truncate">{user.lastMessage}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Chat Window */}
                <div className="bg-gray-900 rounded p-2 border border-gray-700 flex flex-col max-h-96">
                  {selectedChatUser ? (
                    <>
                      <div className="flex-1 overflow-y-auto space-y-2 mb-2">
                        {selectedUserMessages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`text-xs p-2 rounded ${
                              msg.isAdmin
                                ? 'bg-blue-600 text-white ml-4'
                                : 'bg-gray-800 text-gray-300 mr-4'
                            }`}
                          >
                            <p>{msg.message}</p>
                            <p className="text-xs opacity-75 mt-1">
                              {new Date(msg.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-1">
                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSendChatMessage()}
                          placeholder="Type message..."
                          className="flex-1 bg-gray-800 text-white border border-gray-700 rounded px-2 py-1 text-xs"
                        />
                        <button
                          onClick={handleSendChatMessage}
                          className="bg-green-600 text-white px-2 rounded text-xs hover:bg-green-700"
                        >
                          <Send size={12} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-gray-500 text-xs">Select a chat</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Finance */}
          <div className="space-y-3">
            <div className="bg-gray-800 rounded p-3 border border-gray-700">
              <h4 className="text-white font-semibold text-sm mb-2">Sales</h4>
              {purchases.length === 0 ? (
                <p className="text-gray-400 text-xs">No purchases</p>
              ) : (
                <div className="space-y-1">
                  {Object.entries(purchases.reduce((acc: Record<string, { count: number; total: number }>, p) => {
                    const date = new Date(p.timestamp).toLocaleDateString();
                    if (!acc[date]) acc[date] = { count: 0, total: 0 };
                    acc[date].count += 1;
                    acc[date].total += p.amount || 0;
                    return acc;
                  }, {})).map(([date, stats]) => (
                    <div key={date} className="flex justify-between text-xs bg-gray-900 p-1 rounded">
                      <span className="text-white">{date}</span>
                      <span className="text-green-400 font-semibold">TSh {stats.total.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-gray-700 pt-1 flex justify-between text-xs font-semibold mt-2">
                    <span className="text-white">Total</span>
                    <span className="text-green-400">TSh {purchases.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Messages & Notifications */}
          <div className="space-y-3">
            <div className="bg-gray-800 rounded p-3 border border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <h4 className="text-white font-semibold text-sm">User Messages</h4>
                <span className="text-xs text-gray-400">({messages.filter((m) => !m.read).length} unread)</span>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {messages.length === 0 ? (
                  <p className="text-gray-400 text-xs">No messages</p>
                ) : (
                  <>
                    {messages.map((m) => (
                      <div key={m.id} className="bg-gray-900 p-3 rounded border border-gray-700">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-white font-semibold text-sm">{m.userName}</p>
                            <p className="text-gray-400 text-xs">{m.userPhone}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded ${m.read ? 'bg-gray-700 text-gray-400' : 'bg-blue-600 text-white'}`}>
                            {m.read ? 'Read' : 'New'}
                          </span>
                        </div>
                        <p className="text-gray-300 text-xs mb-2">{m.message}</p>
                        <p className="text-gray-500 text-xs mb-2">{new Date(m.timestamp).toLocaleString()}</p>
                        
                        {/* Reply Section */}
                        {selectedMessageId === m.id ? (
                          <div className="mt-2 space-y-2">
                            <textarea
                              value={replyMessage}
                              onChange={(e) => setReplyMessage(e.target.value)}
                              placeholder="Type your reply..."
                              className="w-full bg-gray-800 text-white border border-gray-600 rounded px-2 py-2 text-xs resize-none"
                              rows={3}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleSendReply(m.id)}
                                className="flex-1 bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 flex items-center justify-center gap-1"
                              >
                                <Send size={12} /> Send Reply
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedMessageId(null);
                                  setReplyMessage('');
                                }}
                                className="flex-1 bg-gray-700 text-white px-3 py-1 rounded text-xs hover:bg-gray-600"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedMessageId(m.id);
                                setReplyMessage('');
                              }}
                              className="flex-1 bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 flex items-center justify-center gap-1"
                            >
                              <MessageSquare size={12} /> Reply
                            </button>
                            <button
                              onClick={() => setMessages((msgs) => msgs.filter((msg) => msg.id !== m.id))}
                              className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* Notifications */}
            {notifications.length > 0 && (
              <div className="bg-gray-800 rounded p-3 border border-gray-700">
                <h4 className="text-white font-semibold text-sm mb-2">Notifications</h4>
                <div className="space-y-1">
                  {notifications.map((n, idx) => (
                    <div key={idx} className="text-xs bg-gray-900 p-2 rounded border border-gray-700 text-gray-300">
                      {n}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
