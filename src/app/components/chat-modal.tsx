import { useState, useEffect, useRef } from 'react';
import { X, Send, MessageSquare } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: string;
  isAdmin: boolean;
}

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any | null;
}

export function ChatModal({ isOpen, onClose, user }: ChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get user identifier from Supabase user or legacy user
  const userIdentifier = user?.user_metadata?.phone || user?.phone || user?.phoneNumber || user?.email;
  const userName = user?.user_metadata?.name || user?.name || user?.email?.split('@')[0] || 'User';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!isOpen || !user) return;

    const loadMessages = () => {
      try {
        const allChats = JSON.parse(localStorage.getItem('chatMessages') || '[]');
        const userChats = allChats.filter((msg: ChatMessage) => 
          msg.senderId === userIdentifier || 
          (msg.isAdmin && allChats.some((m: ChatMessage) => m.senderId === userIdentifier))
        );
        
        // Get conversation for this user
        const conversationId = userIdentifier;
        const userMessages = allChats.filter((msg: ChatMessage) => {
          if (msg.isAdmin) {
            // Check if this admin message is for this user
            const msgData = JSON.parse(localStorage.getItem(`chat_${msg.id}`) || '{}');
            return msgData.recipientId === conversationId;
          }
          return msg.senderId === conversationId;
        });
        
        setMessages(userMessages.sort((a: ChatMessage, b: ChatMessage) => 
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        ));
        
        setTimeout(scrollToBottom, 100);
      } catch {
        setMessages([]);
      }
    };

    loadMessages();

    // Poll for new messages every 3 seconds
    const interval = setInterval(loadMessages, 3000);

    // Listen for storage changes
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === 'chatMessages') {
        loadMessages();
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
    };
  }, [isOpen, user, userIdentifier]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !user) return;

    setLoading(true);

    const message: ChatMessage = {
      id: Date.now().toString(),
      senderId: userIdentifier,
      senderName: userName,
      message: newMessage,
      timestamp: new Date().toISOString(),
      isAdmin: false,
    };

    try {
      const allChats = JSON.parse(localStorage.getItem('chatMessages') || '[]');
      allChats.push(message);
      localStorage.setItem('chatMessages', JSON.stringify(allChats));

      // Store metadata for admin to identify recipient
      localStorage.setItem(`chat_${message.id}`, JSON.stringify({
        recipientId: userIdentifier,
        recipientName: userName,
      }));

      setMessages((prev) => [...prev, message]);
      setNewMessage('');
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl flex flex-col h-[90vh] sm:max-h-[600px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
            <h2 className="text-base sm:text-lg font-bold text-white">Chat with Support</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition p-1"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-3">
          {messages.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <MessageSquare className="w-10 h-10 sm:w-12 sm:h-12 text-gray-600 mx-auto mb-2 sm:mb-3" />
              <p className="text-gray-400 text-xs sm:text-sm">No messages yet</p>
              <p className="text-gray-500 text-[10px] sm:text-xs mt-1">Start a conversation with support</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.isAdmin ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] sm:max-w-[75%] rounded-lg p-2 sm:p-3 ${
                    msg.isAdmin
                      ? 'bg-gray-800 border border-gray-700'
                      : 'bg-green-600'
                  }`}
                >
                  <p className="text-white text-xs sm:text-sm">{msg.message}</p>
                  <p
                    className={`text-[10px] sm:text-xs mt-1 ${
                      msg.isAdmin ? 'text-gray-400' : 'text-green-100'
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 sm:p-4 border-t border-gray-700">
          <div className="flex gap-2">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm focus:outline-none focus:border-green-500 resize-none"
              rows={2}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || loading}
              className="bg-green-600 hover:bg-green-700 text-white px-4"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
