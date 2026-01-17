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
  user: { phoneNumber: string; name?: string } | null;
}

export function ChatModal({ isOpen, onClose, user }: ChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!isOpen || !user) return;

    const loadMessages = () => {
      try {
        const allChats = JSON.parse(localStorage.getItem('chatMessages') || '[]');
        const userChats = allChats.filter((msg: ChatMessage) => 
          msg.senderId === user.phoneNumber || 
          (msg.isAdmin && allChats.some((m: ChatMessage) => m.senderId === user.phoneNumber))
        );
        
        // Get conversation for this user
        const conversationId = user.phoneNumber;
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
  }, [isOpen, user]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !user) return;

    setLoading(true);

    const message: ChatMessage = {
      id: Date.now().toString(),
      senderId: user.phoneNumber,
      senderName: user.name || 'User',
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
        recipientId: user.phoneNumber,
        recipientName: user.name || 'User',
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
      className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 w-full max-w-md rounded-t-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-green-500" />
            <h2 className="text-lg font-bold text-white">Chat with Support</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No messages yet</p>
              <p className="text-gray-500 text-xs mt-1">Start a conversation with support</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.isAdmin ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[75%] rounded-lg p-3 ${
                    msg.isAdmin
                      ? 'bg-gray-800 border border-gray-700'
                      : 'bg-green-600'
                  }`}
                >
                  <p className="text-white text-sm">{msg.message}</p>
                  <p
                    className={`text-xs mt-1 ${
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
        <div className="p-4 border-t border-gray-700">
          <div className="flex gap-2">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500 resize-none"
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
