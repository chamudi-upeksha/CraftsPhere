import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { MessageSquare, X, Send, HelpCircle } from 'lucide-react';

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { 
      sender: 'bot', 
      text: '🙏 **Ayubowan!** Welcome to CraftSphere. I can assist you with your handcraft marketplace questions. Ask me about **delivery**, **ordering**, **COD**, **returns**, or **artisan registration**!' 
    }
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMsg = message.trim();
    setMessage('');
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const res = await api.post('/chatbot', { user_message: userMsg });
      if (res.data.success) {
        setMessages(prev => [...prev, { sender: 'bot', text: res.data.data.response }]);
      } else {
        setMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I encountered an issue. Please try again.' }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { sender: 'bot', text: 'Connection issue. Could not reach server.' }]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuery = async (text) => {
    setMessage(text);
  };

  const renderMessageText = (text) => {
    // Process simple markdown bolding **text** and newlines \n
    return text.split('\n').map((line, idx) => {
      const formattedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      return (
        <p 
          key={idx} 
          dangerouslySetInnerHTML={{ __html: formattedLine }} 
          className="mb-1 text-sm leading-relaxed"
        />
      );
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-primary hover:bg-opacity-95 text-background p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center border border-accent border-opacity-35"
          id="chatbot-toggle-btn"
        >
          <MessageSquare size={24} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-background border border-surface border-opacity-70 rounded-2xl shadow-2xl w-80 sm:w-96 h-[480px] flex flex-col overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-primary text-background px-4 py-3 flex justify-between items-center border-b border-surface border-opacity-30">
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 rounded-full bg-accent animate-pulse"></div>
              <h3 className="font-serif font-bold text-lg">CraftSphere Assistant</h3>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-background hover:text-accent transition focus:outline-none"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Grid */}
          <div className="flex-1 p-4 overflow-y-auto bg-[#FAF6F1] space-y-3">
            {messages.map((msg, index) => (
              <div 
                key={index}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[85%] rounded-2xl px-4 py-2 shadow-sm ${
                    msg.sender === 'user' 
                      ? 'bg-secondary text-background rounded-tr-none' 
                      : 'bg-surface text-text rounded-tl-none border border-surface'
                  }`}
                >
                  {renderMessageText(msg.text)}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-surface text-text rounded-2xl rounded-tl-none px-4 py-2 border border-surface flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick FAQ Tags */}
          <div className="px-4 py-2 bg-background border-t border-surface border-opacity-30 flex flex-wrap gap-1.5">
            <button 
              onClick={() => quickQuery('How long does shipping take?')} 
              className="text-[10px] bg-surface text-primary px-2 py-0.5 rounded-full hover:bg-primary hover:text-background transition"
            >
              Delivery time?
            </button>
            <button 
              onClick={() => quickQuery('Is there a Cash on Delivery (COD) option?')} 
              className="text-[10px] bg-surface text-primary px-2 py-0.5 rounded-full hover:bg-primary hover:text-background transition"
            >
              COD option?
            </button>
            <button 
              onClick={() => quickQuery('How do I register as a seller?')} 
              className="text-[10px] bg-surface text-primary px-2 py-0.5 rounded-full hover:bg-primary hover:text-background transition"
            >
              Sell Crafts?
            </button>
          </div>

          {/* Input Form */}
          <form 
            onSubmit={handleSend}
            className="p-3 bg-background border-t border-surface border-opacity-40 flex items-center space-x-2"
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 bg-surface bg-opacity-40 border border-surface rounded-full px-4 py-2 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
            />
            <button
              type="submit"
              className="bg-primary text-background p-2 rounded-full hover:bg-opacity-90 transition shadow-md"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatbotWidget;
