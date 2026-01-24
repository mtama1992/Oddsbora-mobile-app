import { useEffect, useMemo, useState, useRef } from 'react';
import { Bell, MessageSquare, Plus, Send, Trash2, Users, Upload, Download, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { SuperAdminPanel } from './SuperAdminPanel';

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
  predictions?: Array<{
    teams: string;
    odds: string;
    predictionType: string;
    matchTime: string;
  }>;
  totalOdds?: string;
  predictionsCount?: number;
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
  const [activeTab, setActiveTab] = useState<'predictions' | 'messages' | 'notifications' | 'partners' | 'ads' | 'chat' | 'finance' | 'users'>('predictions');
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
    homeTeam: '',
    awayTeam: '',
    odds: '',
    predictionType: '',
    matchDate: '',
    matchTime: '',
    confidence: 'High' as Confidence,
    category: '',
    isFree: false,
    bettingPartnerLinks: [{ name: '', url: '' }],
  });
  const [replyMessage, setReplyMessage] = useState('');
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{ show: boolean; message: string; type: 'success' | 'error' }>({ show: false, message: '', type: 'success' });

  // File input ref for bulk upload
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      { name: 'BetPawa', url: 'https://www.betpawa.co.tz', logo: '/betpawa-logo.svg' },
      { name: 'Lionbet', url: 'https://www.lionbet.co.tz', logo: '/lionbet-logo.svg' },
      { name: 'Betway', url: 'https://www.betway.co.tz', logo: '/betway-logo.svg' },
      { name: '888bet', url: 'https://www.888bet.co.tz', logo: '/888bet-logo.svg' },
      { name: 'SportyBet', url: 'https://www.sportybet.co.tz', logo: '/sportybet-logo.svg' },
      { name: 'SportPesa', url: 'https://www.sportpesa.co.tz', logo: '/sportpesa-logo.svg' },
    ],
    []
  );

  const baseCategories = ['Sure Odd', 'Over 2.5', 'Over 1.5', 'Premium', 'Admin Special', 'Free Prediction'];
  const categories = useMemo(
    () => Array.from(new Set([...baseCategories, ...adminCategories.filter(c => !c.isLocked).map((c) => c.name).filter(Boolean)])),
    [adminCategories]
  );

  const addNotification = (text: string) => setNotifications((n) => [text, ...n]);

  // Category Management Functions
  const handleAddCategory = () => {
    const categoryName = prompt('Enter new category name:');
    if (!categoryName?.trim()) return;
    
    if (categories.includes(categoryName.trim())) {
      alert('Category already exists!');
      return;
    }

    const newCategory: AdminCategory = {
      id: Date.now().toString(),
      name: categoryName.trim(),
      isLocked: false,
      color: '#10b981',
      teams: [],
    };
    
    setAdminCategories((cats) => [...cats, newCategory]);
    addNotification(`Category "${categoryName}" added`);
  };

  const handleToggleCategoryLock = (categoryId: string) => {
    setAdminCategories((cats) =>
      cats.map((c) => (c.id === categoryId ? { ...c, isLocked: !c.isLocked } : c))
    );
  };

  const handleDeleteCategory = (categoryId: string) => {
    const category = adminCategories.find((c) => c.id === categoryId);
    if (!category) return;
    
    const predictionsInCategory = predictions.filter((p) => p.category === category.name);
    if (predictionsInCategory.length > 0) {
      const confirmDelete = confirm(
        `This category has ${predictionsInCategory.length} prediction(s). Delete anyway?`
      );
      if (!confirmDelete) return;
    }

    setAdminCategories((cats) => cats.filter((c) => c.id !== categoryId));
    addNotification(`Category "${category.name}" deleted`);
  };

  const handleUpdateCategoryColor = (categoryId: string, color: string) => {
    setAdminCategories((cats) =>
      cats.map((c) => (c.id === categoryId ? { ...c, color } : c))
    );
  };

  const handleAddPrediction = () => {
    if (!formData.homeTeam || !formData.awayTeam || !formData.odds || !formData.predictionType || !formData.category) {
      alert('Please fill all required fields (Home Team, Away Team, Odds, Prediction Type, Category)');
      return;
    }
    
    if (!formData.matchDate || !formData.matchTime) {
      alert('Please select match date and time');
      return;
    }

    const teams = `${formData.homeTeam} vs ${formData.awayTeam}`;
    const matchTime = `${formData.matchDate} ${formData.matchTime}`;
    const isFree = formData.category === 'Free Prediction' ? true : formData.isFree;
    
    const newPred: AdminPrediction = {
      id: Date.now().toString(),
      teams,
      odds: formData.odds,
      predictionType: formData.predictionType,
      matchTime,
      confidence: formData.confidence,
      category: formData.category,
      isFree: isFree,
      bettingPartnerLinks: formData.bettingPartnerLinks,
      createdAt: new Date().toISOString(),
    };
    setPredictions((p) => [newPred, ...p]);
    addNotification(`New prediction added: ${teams}`);
    setFormData({
      homeTeam: '',
      awayTeam: '',
      odds: '',
      predictionType: '',
      matchDate: '',
      matchTime: '',
      confidence: 'High',
      category: '',
      isFree: false,
      bettingPartnerLinks: [{ name: '', url: '' }],
    });
  };

  const handleDeletePrediction = (id: string) => {
    setPredictions((p) => p.filter((x) => x.id !== id));
  };

  // Bulk Upload Functions
  const handleDownloadTemplate = () => {
    const template = `Home Team,Away Team,Match Date,Match Time,Category,Prediction Type,Odds,Confidence,Is Free
Simba SC,Yanga SC,2026-01-25,18:00,Sure Odd,Home Win,2.35,High,No
Manchester United,Liverpool,2026-01-26,20:00,Over 2.5,Over 2.5 Goals,1.85,High,No
Barcelona,Real Madrid,2026-01-27,21:30,Over 1.5,Over 1.5 Goals,1.55,High,No
Chelsea,Arsenal,2026-01-28,19:45,Premium,Both Teams To Score,1.75,Medium,No
Bayern Munich,Dortmund,2026-01-29,20:30,Admin Special,Draw,3.10,Medium,No
PSG,Marseille,2026-01-30,21:00,Free Prediction,Away Win,3.20,Low,Yes`;

    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'predictions_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const parseCSV = (text: string): string[][] => {
    const lines = text.split('\n');
    return lines.map(line => {
      const values: string[] = [];
      let currentValue = '';
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(currentValue.trim());
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim());
      return values;
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const rows = parseCSV(text);

      // Skip header row
      const dataRows = rows.slice(1).filter(row => row.length >= 8 && row[0]);

      if (dataRows.length === 0) {
        setUploadStatus({ show: true, message: 'No valid data found in file', type: 'error' });
        setTimeout(() => setUploadStatus({ show: false, message: '', type: 'success' }), 3000);
        return;
      }

      const newPredictions: AdminPrediction[] = [];
      let errors = 0;

      dataRows.forEach((row, index) => {
        try {
          const [homeTeam, awayTeam, matchDate, matchTime, category, predictionType, odds, confidence, isFreeStr] = row;

          // Validate required fields
          if (!homeTeam || !awayTeam || !matchDate || !matchTime || !category || !predictionType || !odds) {
            errors++;
            return;
          }

          // Validate category exists
          if (!categories.includes(category)) {
            errors++;
            console.warn(`Row ${index + 2}: Invalid category "${category}"`);
            return;
          }

          const teams = `${homeTeam} vs ${awayTeam}`;
          const matchDateTime = `${matchDate} ${matchTime}`;
          const isFree = category === 'Free Prediction' || isFreeStr?.toLowerCase() === 'yes';
          const validConfidence = ['High', 'Medium', 'Low'].includes(confidence) ? confidence as Confidence : 'Medium';

          const newPred: AdminPrediction = {
            id: `${Date.now()}_${index}`,
            teams,
            odds: odds,
            predictionType: predictionType,
            matchTime: matchDateTime,
            confidence: validConfidence,
            category: category,
            isFree: isFree,
            bettingPartnerLinks: [],
            createdAt: new Date().toISOString(),
          };

          newPredictions.push(newPred);
        } catch (err) {
          errors++;
          console.error(`Error processing row ${index + 2}:`, err);
        }
      });

      if (newPredictions.length > 0) {
        setPredictions((p) => [...newPredictions, ...p]);
        addNotification(`✅ Uploaded ${newPredictions.length} prediction(s)${errors > 0 ? ` (${errors} errors)` : ''}`);
        setUploadStatus({ 
          show: true, 
          message: `Successfully uploaded ${newPredictions.length} predictions${errors > 0 ? `. ${errors} rows had errors.` : ''}`, 
          type: 'success' 
        });
      } else {
        setUploadStatus({ show: true, message: 'No valid predictions found', type: 'error' });
      }

      setTimeout(() => setUploadStatus({ show: false, message: '', type: 'success' }), 5000);
      
      // Reset file input
      event.target.value = '';
    } catch (error) {
      console.error('File upload error:', error);
      setUploadStatus({ show: true, message: 'Error reading file. Please check format.', type: 'error' });
      setTimeout(() => setUploadStatus({ show: false, message: '', type: 'success' }), 3000);
    }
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

  // Export purchases to Excel (CSV format)
  const handleExportToExcel = () => {
    if (purchases.length === 0) {
      alert('No purchases to export');
      return;
    }

    // Create CSV header
    let csv = 'Date,Time,Transaction ID,Category,Phone Number,Payment Method,Amount (TSh),Predictions Count,Total Odds,Status\n';

    // Add data rows
    purchases.forEach((purchase) => {
      const date = new Date(purchase.timestamp);
      const dateStr = date.toLocaleDateString();
      const timeStr = date.toLocaleTimeString();
      const category = purchase.category || 'N/A';
      const phone = purchase.phone || 'N/A';
      const method = purchase.method || 'N/A';
      const amount = purchase.amount || 0;
      const predictionsCount = purchase.predictionsCount || 0;
      const totalOdds = purchase.totalOdds || 'N/A';
      
      csv += `"${dateStr}","${timeStr}","${purchase.id}","${category}","${phone}","${method}",${amount},${predictionsCount},"${totalOdds}","Completed"\n`;
    });

    // Create and download file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filename = `OddBora_Sales_Report_${new Date().toISOString().split('T')[0]}.csv`;
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  };


  return (
    <div className="px-3 sm:px-4 py-3 sm:py-4 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <h2 className="text-lg sm:text-xl font-bold text-white">Admin Panel</h2>
      </div>

      {/* SECTION 1: PREDICTIONS */}
      <div className="bg-gray-900 rounded-lg p-3 sm:p-4 border border-gray-700">
        <h3 className="text-base sm:text-lg font-bold text-green-500 mb-3 sm:mb-4">Predictions</h3>
        <div className="space-y-3 sm:space-y-4">
          {/* Add New Prediction Form */}
          <div className="bg-gray-800 rounded-lg p-3 sm:p-4 border border-gray-700">
            <h4 className="text-white font-semibold mb-3 text-sm flex items-center gap-2">
              <span>Add New Prediction</span>
            </h4>
            
            {/* Match Details Section */}
            <div className="space-y-3 mb-4">
              <div className="bg-gray-900 rounded p-3 border border-gray-700">
                <p className="text-green-400 text-xs font-semibold mb-2">⚽ Match Details</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-white text-xs font-semibold mb-1 block">Home Team *</label>
                    <input
                      type="text"
                      placeholder="e.g., Simba SC"
                      value={formData.homeTeam}
                      onChange={(e) => setFormData({ ...formData, homeTeam: e.target.value })}
                      className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-white text-xs font-semibold mb-1 block">Away Team *</label>
                    <input
                      type="text"
                      placeholder="e.g., Yanga SC"
                      value={formData.awayTeam}
                      onChange={(e) => setFormData({ ...formData, awayTeam: e.target.value })}
                      className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-white text-xs font-semibold mb-1 block">Match Date *</label>
                    <input
                      type="date"
                      value={formData.matchDate}
                      onChange={(e) => setFormData({ ...formData, matchDate: e.target.value })}
                      className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-white text-xs font-semibold mb-1 block">Match Time *</label>
                    <input
                      type="time"
                      value={formData.matchTime}
                      onChange={(e) => setFormData({ ...formData, matchTime: e.target.value })}
                      className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Prediction Details Section */}
              <div className="bg-gray-900 rounded p-3 border border-gray-700">
                <p className="text-blue-400 text-xs font-semibold mb-2">🎯 Prediction Details</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-white text-xs font-semibold mb-1 block">Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => {
                        const newCategory = e.target.value;
                        setFormData({ 
                          ...formData, 
                          category: newCategory,
                          isFree: newCategory === 'Free Prediction'
                        });
                      }}
                      className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none"
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c === 'Free Prediction' ? '🎁 ' : ''}{c}
                        </option>
                      ))}
                    </select>
                    {formData.category === 'Free Prediction' && (
                      <p className="text-green-400 text-xs mt-1">✓ This will be a free prediction</p>
                    )}
                  </div>
                  <div>
                    <label className="text-white text-xs font-semibold mb-1 block">Prediction Type *</label>
                    <input
                      type="text"
                      placeholder="e.g., Over 2.5 Goals, Home Win"
                      value={formData.predictionType}
                      onChange={(e) => setFormData({ ...formData, predictionType: e.target.value })}
                      className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-white text-xs font-semibold mb-1 block">Odds *</label>
                    <input
                      type="text"
                      placeholder="e.g., 2.35"
                      value={formData.odds}
                      onChange={(e) => setFormData({ ...formData, odds: e.target.value })}
                      className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-white text-xs font-semibold mb-1 block">Confidence Level</label>
                    <select
                      value={formData.confidence}
                      onChange={(e) => setFormData({ ...formData, confidence: e.target.value as Confidence })}
                      className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 text-sm focus:border-green-500 focus:outline-none"
                    >
                      <option value="High">🔥 High Confidence</option>
                      <option value="Medium">⚡ Medium Confidence</option>
                      <option value="Low">💡 Low Confidence</option>
                    </select>
                  </div>
                </div>

                {/* Free Prediction Toggle - Only show if not Free Prediction category */}
                {formData.category !== 'Free Prediction' && (
                  <div className="mt-3 bg-gray-800 rounded px-3 py-2 border border-gray-700">
                    <label className="text-white text-xs font-semibold flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isFree}
                        onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
                        className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                      />
                      <span className="flex items-center gap-2">
                        {formData.isFree ? '✅' : '🔒'} 
                        {formData.isFree ? 'Make this prediction free (Visible to all users)' : 'Premium Prediction (Requires payment)'}
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </div>

            <Button 
              onClick={handleAddPrediction} 
              className="w-full bg-green-600 hover:bg-green-700 text-white text-sm py-3 font-semibold"
            >
              <Plus size={16} className="mr-2" /> Add Prediction
            </Button>
          </div>

          {/* Bulk Upload Section */}
          <div className="bg-gray-800 rounded-lg p-3 sm:p-4 border border-gray-700">
            <h4 className="text-white font-semibold mb-3 text-sm flex items-center gap-2">
              <Upload size={16} className="text-blue-400" />
              <span>Bulk Upload Predictions</span>
            </h4>
            
            <div className="space-y-3">
              {/* Upload Status Alert */}
              {uploadStatus.show && (
                <div className={`rounded-lg p-3 border ${
                  uploadStatus.type === 'success' 
                    ? 'bg-green-900/30 border-green-500 text-green-400' 
                    : 'bg-red-900/30 border-red-500 text-red-400'
                }`}>
                  <p className="text-sm">{uploadStatus.message}</p>
                </div>
              )}

              <div className="bg-gray-900 rounded p-3 border border-gray-700">
                <p className="text-gray-400 text-xs mb-3">
                  Upload a CSV file with your predictions. The file should have columns: Home Team, Away Team, Match Date, Match Time, Category, Prediction Type, Odds, Confidence, Is Free
                </p>
                
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={handleDownloadTemplate}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm py-2"
                  >
                    <Download size={16} className="mr-2" /> Download Template
                  </Button>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-sm py-2"
                  >
                    <Upload size={16} className="mr-2" /> Upload CSV
                  </Button>
                </div>

                <div className="mt-3 text-xs text-gray-400 space-y-1">
                  <p>📋 <strong>Format Requirements:</strong></p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Date Format: YYYY-MM-DD (e.g., 2026-01-25)</li>
                    <li>Time Format: HH:MM (e.g., 18:00)</li>
                    <li>Category: Must match existing categories</li>
                    <li>Confidence: High, Medium, or Low</li>
                    <li>Is Free: Yes or No</li>
                  </ul>
                </div>
              </div>
            </div>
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
                      <p className="text-gray-500 text-xs">Category: {p.category}</p>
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

      {/* SECTION 2: CATEGORY MANAGEMENT */}
      <div className="bg-gray-900 rounded-lg p-3 sm:p-4 border border-gray-700">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h3 className="text-base sm:text-lg font-bold text-cyan-500">Category Management</h3>
          <Button
            onClick={handleAddCategory}
            className="bg-cyan-600 hover:bg-cyan-700 text-white text-xs sm:text-sm py-1 px-3"
          >
            <Plus size={14} className="mr-1" /> New Category
          </Button>
        </div>

        <div className="space-y-2">
          {/* Base Categories (Read-only) */}
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <h4 className="text-white font-semibold text-sm mb-2">Default Categories</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {baseCategories.map((cat) => {
                const predCount = predictions.filter((p) => p.category === cat).length;
                return (
                  <div
                    key={cat}
                    className="bg-gray-900 border border-gray-700 rounded px-3 py-2 flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <p className="text-white font-semibold text-sm">{cat}</p>
                      <p className="text-gray-400 text-xs">{predCount} prediction(s)</p>
                    </div>
                    <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded">Default</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Categories */}
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <h4 className="text-white font-semibold text-sm mb-2">
              Custom Categories ({adminCategories.length})
            </h4>
            {adminCategories.length === 0 ? (
              <p className="text-gray-400 text-xs">No custom categories yet. Click "New Category" to add one.</p>
            ) : (
              <div className="space-y-2">
                {adminCategories.map((cat) => {
                  const predCount = predictions.filter((p) => p.category === cat.name).length;
                  return (
                    <div
                      key={cat.id}
                      className="bg-gray-900 border border-gray-700 rounded p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-4 h-4 rounded"
                              style={{ backgroundColor: cat.color || '#10b981' }}
                            />
                            <p className="text-white font-semibold text-sm">{cat.name}</p>
                          </div>
                          <p className="text-gray-400 text-xs mt-1">{predCount} prediction(s)</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleCategoryLock(cat.id)}
                            className={`text-xs px-2 py-1 rounded ${
                              cat.isLocked
                                ? 'bg-red-600 text-white'
                                : 'bg-green-600 text-white'
                            }`}
                            title={cat.isLocked ? 'Click to enable' : 'Click to disable'}
                          >
                            {cat.isLocked ? 'Disabled' : 'Active'}
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="text-red-500 hover:text-red-400"
                            title="Delete category"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Color Picker */}
                      <div className="flex items-center gap-2">
                        <label className="text-gray-400 text-xs">Color:</label>
                        <input
                          type="color"
                          value={cat.color || '#10b981'}
                          onChange={(e) => handleUpdateCategoryColor(cat.id, e.target.value)}
                          className="w-8 h-6 rounded border border-gray-600 cursor-pointer"
                        />
                        <span className="text-gray-500 text-xs">{cat.color || '#10b981'}</span>
                      </div>

                      {cat.isLocked && (
                        <div className="bg-red-900/30 border border-red-700 rounded px-2 py-1">
                          <p className="text-red-300 text-xs">
                            ⚠️ This category is disabled and won't appear in the app
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Category Statistics */}
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <h4 className="text-white font-semibold text-sm mb-2">Category Statistics</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <div className="bg-gray-900 rounded p-2">
                <p className="text-gray-400 text-xs">Total Categories</p>
                <p className="text-white font-bold text-lg">{baseCategories.length + adminCategories.length}</p>
              </div>
              <div className="bg-gray-900 rounded p-2">
                <p className="text-gray-400 text-xs">Active Custom</p>
                <p className="text-green-400 font-bold text-lg">
                  {adminCategories.filter((c) => !c.isLocked).length}
                </p>
              </div>
              <div className="bg-gray-900 rounded p-2">
                <p className="text-gray-400 text-xs">Disabled</p>
                <p className="text-red-400 font-bold text-lg">
                  {adminCategories.filter((c) => c.isLocked).length}
                </p>
              </div>
            </div>
          </div>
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
      <div className="bg-gray-900 rounded-lg p-3 sm:p-4 border border-gray-700">
        <h3 className="text-base sm:text-lg font-bold text-red-500 mb-3 sm:mb-4">Finance & Messages</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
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
            {/* Summary Card */}
            <div className="bg-gray-800 rounded p-3 border border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-white font-semibold text-sm">Sales Summary</h4>
                <Button
                  onClick={handleExportToExcel}
                  className="bg-green-600 hover:bg-green-700 text-white text-xs py-1 px-3 flex items-center gap-1"
                  disabled={purchases.length === 0}
                >
                  <FileSpreadsheet size={14} />
                  Export to Excel
                </Button>
              </div>
              
              {purchases.length === 0 ? (
                <p className="text-gray-400 text-xs">No purchases yet</p>
              ) : (
                <div className="space-y-2">
                  {/* Daily Breakdown */}
                  <div className="space-y-1">
                    {Object.entries(purchases.reduce((acc: Record<string, { count: number; total: number }>, p) => {
                      const date = new Date(p.timestamp).toLocaleDateString();
                      if (!acc[date]) acc[date] = { count: 0, total: 0 };
                      acc[date].count += 1;
                      acc[date].total += p.amount || 0;
                      return acc;
                    }, {})).map(([date, stats]) => (
                      <div key={date} className="flex justify-between text-xs bg-gray-900 p-2 rounded">
                        <div>
                          <span className="text-white font-semibold">{date}</span>
                          <span className="text-gray-400 ml-2">({stats.count} sales)</span>
                        </div>
                        <span className="text-green-400 font-semibold">TSh {stats.total.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Total */}
                  <div className="border-t border-gray-700 pt-2 flex justify-between text-sm font-semibold">
                    <span className="text-white">Total Revenue</span>
                    <span className="text-green-400">TSh {purchases.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Detailed Purchases Table */}
            {purchases.length > 0 && (
              <div className="bg-gray-800 rounded p-3 border border-gray-700">
                <h4 className="text-white font-semibold text-sm mb-3">Recent Transactions</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-900 border-b border-gray-700">
                      <tr>
                        <th className="text-left py-2 px-2 text-gray-400 font-semibold">Date/Time</th>
                        <th className="text-left py-2 px-2 text-gray-400 font-semibold">Category</th>
                        <th className="text-left py-2 px-2 text-gray-400 font-semibold">Phone</th>
                        <th className="text-center py-2 px-2 text-gray-400 font-semibold">Tips</th>
                        <th className="text-right py-2 px-2 text-gray-400 font-semibold">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {purchases.slice().reverse().slice(0, 20).map((purchase) => (
                        <tr key={purchase.id} className="hover:bg-gray-700/30">
                          <td className="py-2 px-2 text-gray-300">
                            <div>{new Date(purchase.timestamp).toLocaleDateString()}</div>
                            <div className="text-[10px] text-gray-500">{new Date(purchase.timestamp).toLocaleTimeString()}</div>
                          </td>
                          <td className="py-2 px-2 text-white font-medium">{purchase.category || 'N/A'}</td>
                          <td className="py-2 px-2 text-gray-300">{purchase.phone}</td>
                          <td className="py-2 px-2 text-center">
                            <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-[10px]">
                              {purchase.predictionsCount || 0}
                            </span>
                          </td>
                          <td className="py-2 px-2 text-right text-green-400 font-semibold">
                            TSh {(purchase.amount || 0).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {purchases.length > 20 && (
                  <p className="text-gray-400 text-xs mt-2 text-center">
                    Showing 20 most recent transactions. Export to see all.
                  </p>
                )}
              </div>
            )}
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

      {/* SECTION: SUPER ADMIN - USER MANAGEMENT */}
      <div className="bg-gray-900 rounded-lg p-3 sm:p-4 border border-gray-700">
        <h3 className="text-base sm:text-lg font-bold text-purple-500 mb-3 sm:mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          User Management
        </h3>
        <SuperAdminPanel />
      </div>
    </div>
  );
}
