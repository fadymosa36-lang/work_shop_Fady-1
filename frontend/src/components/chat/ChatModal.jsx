import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { getMessages, sendMessage, subscribeToMessages, markMessagesAsRead } from '../../services/supabaseService';
import { X, Send, Loader2, User } from 'lucide-react';

export default function ChatModal({ booking, onClose }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!booking?.id) return;

    const fetchMessages = async () => {
      try {
        const data = await getMessages(booking.id);
        setMessages(data);
        await markMessagesAsRead(booking.id);
      } catch (err) {
        console.error('Error loading messages:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    const subscription = subscribeToMessages(booking.id, async (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
      if (newMsg.sender_id !== user?.id) {
        await markMessagesAsRead(booking.id);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [booking?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    setError(null);
    try {
      await sendMessage(booking.id, newMessage);
      setNewMessage('');
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (!booking) return null;

  // Determine chat partner
  const isClient = user?.active_role === 'client';
  const partnerName = isClient ? booking.worker?.name : booking.client?.name;
  const partnerAvatar = isClient ? booking.worker?.avatar : booking.client?.avatar;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      
      {/* Modal */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }} 
        animate={{ opacity: 1, scale: 1, y: 0 }} 
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-lg h-[600px] flex flex-col bg-surface-50 dark:bg-surface-900 rounded-3xl shadow-2xl overflow-hidden border border-surface-200 dark:border-surface-800"
      >
        {/* Header */}
        <div className="p-4 border-b border-surface-200 dark:border-surface-800 flex items-center justify-between bg-white dark:bg-surface-900 z-10">
          <div className="flex items-center gap-3">
            {partnerAvatar ? (
              <img src={partnerAvatar} alt={partnerName} className="w-10 h-10 rounded-full object-cover bg-surface-200" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-500">
                <User className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3 className="font-semibold text-surface-900 dark:text-white">{partnerName || 'Chat'}</h3>
              <p className="text-xs text-surface-500">{booking.service_title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-xl transition-colors">
            <X className="w-5 h-5 text-surface-400" />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-2 text-center text-sm border-b border-red-200">
            {error}
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-surface-400 space-y-2">
              <div className="w-12 h-12 rounded-full bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
                <Send className="w-5 h-5" />
              </div>
              <p>{t('chat.sayHello', 'Say hello to start the conversation')}</p>
            </div>
          ) : (
            messages.map((msg, i) => {
              const isMine = msg.sender_id === user?.id;
              // Add a little gap if previous message was from someone else
              const prevMsg = i > 0 ? messages[i - 1] : null;
              const isFirstInGroup = !prevMsg || prevMsg.sender_id !== msg.sender_id;

              return (
                <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} ${isFirstInGroup ? 'mt-4' : 'mt-1'}`}>
                  <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                    isMine 
                      ? 'bg-primary-500 text-white rounded-br-sm' 
                      : 'bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-900 dark:text-white rounded-bl-sm'
                  }`}>
                    {msg.content}
                    <div className={`text-[10px] mt-1 text-end ${isMine ? 'text-primary-200' : 'text-surface-400'}`}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="p-4 bg-white dark:bg-surface-900 border-t border-surface-200 dark:border-surface-800 flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={t('chat.typeMessage', 'Type a message...')}
            className="flex-1 input-field py-3 rounded-full"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="w-12 h-12 rounded-full bg-primary-500 text-white flex items-center justify-center hover:bg-primary-600 disabled:opacity-50 transition-colors flex-shrink-0"
          >
            {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-1" />}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
