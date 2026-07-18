/**
 * @file ChatbotWidget.jsx
 * @description Component that provides a floating chatbot widget for user assistance.
 */

import React, { useState, useEffect, useRef } from "react";
import api from "../services/api";
import { MessageSquare, X, Send, HelpCircle } from "lucide-react";

/**
 * ChatbotWidget Component
 *
 * Renders a toggleable chatbot interface fixed to the bottom right of the screen.
 * Users can interact with the bot to get answers regarding the marketplace.
 *
 * @returns {JSX.Element} The rendered ChatbotWidget component.
 */
const ChatbotWidget = () => {
  // State to manage whether the chat window is open or closed
  const [isOpen, setIsOpen] = useState(false);

  // State for the current input message
  const [message, setMessage] = useState("");

  // State to store the history of chat messages
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "🙏 **Ayubowan!** Welcome to CraftSphere. I can assist you with your handcraft marketplace questions. Ask me about **delivery**, **ordering**, **COD**, **returns**, or **artisan registration**!",
    },
  ]);

  // State to indicate when the bot is processing a response
  const [loading, setLoading] = useState(false);

  // Reference to the end of the chat, used for auto-scrolling
  const chatEndRef = useRef(null);

  /**
   * Effect hook to scroll to the bottom of the chat whenever new messages are added
   * or when the chat window is opened.
   */
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  /**
   * Handle the form submission when a user sends a message.
   *
   * @param {React.FormEvent} e - The form submission event.
   */
  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMsg = message.trim();

    // Clear the input field and add the user's message to the chat history
    setMessage("");
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setLoading(true);

    try {
      // Send the user's message to the backend chatbot API
      const res = await api.post("/chatbot", { user_message: userMsg });

      if (res.data.success) {
        // Add the bot's successful response to the chat history
        setMessages((prev) => [
          ...prev,
          { sender: "bot", text: res.data.data.response },
        ]);
      } else {
        // Handle logic failure from the backend
        setMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: "Sorry, I encountered an issue. Please try again.",
          },
        ]);
      }
    } catch (err) {
      console.error(err);
      // Handle network or server errors
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Connection issue. Could not reach server." },
      ]);
    } finally {
      // Always stop the loading indicator
      setLoading(false);
    }
  };

  /**
   * Pre-fill the input field with a quick query text.
   *
   * @param {string} text - The quick query text to be set in the input field.
   */
  const quickQuery = async (text) => {
    setMessage(text);
  };

  /**
   * Helper function to format basic markdown elements in the chat text.
   * Converts **text** to bold and handles newlines.
   *
   * @param {string} text - The text to format.
   * @returns {JSX.Element[]} An array of formatted paragraph elements.
   */
  const renderMessageText = (text) => {
    // Split text by newline to render separate paragraphs
    return text.split("\n").map((line, idx) => {
      // Replace markdown-style bold syntax with HTML strong tags
      const formattedLine = line.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>",
      );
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
      {/* Floating Toggle Button (visible when chat is closed) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-primary hover:bg-opacity-95 text-background p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center border border-accent border-opacity-35"
          id="chatbot-toggle-btn"
        >
          <MessageSquare size={24} />
        </button>
      )}

      {/* Main Chat Window (visible when chat is open) */}
      {isOpen && (
        <div className="bg-background border border-surface border-opacity-70 rounded-2xl shadow-2xl w-80 sm:w-96 h-[480px] flex flex-col overflow-hidden animate-fade-in">
          {/* Header Section */}
          <div className="bg-primary text-background px-4 py-3 flex justify-between items-center border-b border-surface border-opacity-30">
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 rounded-full bg-accent animate-pulse"></div>
              <h3 className="font-serif font-bold text-lg">
                CraftSphere Assistant
              </h3>
            </div>
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="text-background hover:text-accent transition focus:outline-none"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Grid Section */}
          <div className="flex-1 p-4 overflow-y-auto bg-[#FAF6F1] space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {/* Individual Message Bubble */}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2 shadow-sm ${
                    msg.sender === "user"
                      ? "bg-secondary text-background rounded-tr-none" // User styling
                      : "bg-surface text-text rounded-tl-none border border-surface" // Bot styling
                  }`}
                >
                  {renderMessageText(msg.text)}
                </div>
              </div>
            ))}

            {/* Loading Indicator for Bot Response */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-surface text-text rounded-2xl rounded-tl-none px-4 py-2 border border-surface flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            {/* Invisible div to scroll into view when new messages arrive */}
            <div ref={chatEndRef} />
          </div>

          {/* Quick FAQ Suggestion Tags */}
          <div className="px-4 py-2 bg-background border-t border-surface border-opacity-30 flex flex-wrap gap-1.5">
            <button
              onClick={() => quickQuery("How long does shipping take?")}
              className="text-[10px] bg-surface text-primary px-2 py-0.5 rounded-full hover:bg-primary hover:text-background transition"
            >
              Delivery time?
            </button>
            <button
              onClick={() =>
                quickQuery("Is there a Cash on Delivery (COD) option?")
              }
              className="text-[10px] bg-surface text-primary px-2 py-0.5 rounded-full hover:bg-primary hover:text-background transition"
            >
              COD option?
            </button>
            <button
              onClick={() => quickQuery("How do I register as a seller?")}
              className="text-[10px] bg-surface text-primary px-2 py-0.5 rounded-full hover:bg-primary hover:text-background transition"
            >
              Sell Crafts?
            </button>
          </div>

          {/* User Input Form */}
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
            {/* Send Message Button */}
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
