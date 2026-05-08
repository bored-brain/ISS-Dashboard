import { useState, useRef, useEffect } from 'react';
import {
  IoChatbubbleEllipses,
  IoClose,
  IoSend,
  IoTrash,
  IoRocket,
} from 'react-icons/io5';
import useChat from '../hooks/useChat';

export default function Chatbot() {
  const {
    messages,
    isOpen,
    isLoading,
    sendMessage,
    toggleChat,
    closeChat,
    clearChat,
  } = useChat();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      sendMessage(input);
      setInput('');
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={toggleChat}
          id="chat-toggle-btn"
          aria-label="Open chat"
          style={{
            position: 'fixed',
            bottom: 28,
            right: 28,
            width: 60,
            height: 60,
            borderRadius: 18,
            background: 'var(--accent-gradient)',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 26,
            boxShadow: '0 8px 32px var(--glow-primary)',
            transition: 'all 0.3s ease',
            zIndex: 1000,
            animation: 'fadeInUp 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.08) translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
          }}
        >
          <IoChatbubbleEllipses />
          {messages.length > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: 'var(--error)',
                color: 'white',
                fontSize: 11,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {messages.length}
            </span>
          )}
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: 28,
            right: 28,
            width: 400,
            maxWidth: 'calc(100vw - 56px)',
            height: 560,
            maxHeight: 'calc(100vh - 100px)',
            borderRadius: 20,
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            boxShadow: '0 25px 80px rgba(0,0,0,0.35)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 1000,
            animation: 'fadeInUp 0.3s ease',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px 20px',
              background: 'var(--accent-gradient)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IoRocket style={{ color: 'white', fontSize: 18 }} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ color: 'white', fontSize: 15, fontWeight: 700 }}>Space AI Assistant</h3>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>
                Dashboard data only
              </p>
            </div>
            <button
              onClick={clearChat}
              title="Clear chat"
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: 'none',
                borderRadius: 8,
                padding: 8,
                cursor: 'pointer',
                color: 'white',
                display: 'flex',
                fontSize: 16,
              }}
            >
              <IoTrash />
            </button>
            <button
              onClick={closeChat}
              title="Close chat"
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: 'none',
                borderRadius: 8,
                padding: 8,
                cursor: 'pointer',
                color: 'white',
                display: 'flex',
                fontSize: 16,
              }}
            >
              <IoClose />
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {messages.length === 0 && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: 'var(--text-muted)',
                }}
              >
                <IoRocket style={{ fontSize: 40, marginBottom: 12, opacity: 0.4 }} />
                <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>
                  Welcome to Space AI
                </p>
                <p style={{ fontSize: 12, lineHeight: 1.6 }}>
                  Ask me about ISS position, speed, astronauts, or news articles currently loaded.
                </p>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    marginTop: 16,
                  }}
                >
                  {['Where is the ISS?', 'How fast is it?', 'Who is in space?', 'Show me news'].map(
                    (q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        style={{
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border-color)',
                          borderRadius: 10,
                          padding: '8px 14px',
                          color: 'var(--text-secondary)',
                          fontSize: 12,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          textAlign: 'left',
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.borderColor = 'var(--accent-primary)';
                          e.target.style.color = 'var(--text-primary)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.borderColor = 'var(--border-color)';
                          e.target.style.color = 'var(--text-secondary)';
                        }}
                      >
                        {q}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`chat-message ${msg.role === 'user' ? 'user' : 'bot'}`}
              >
                <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{msg.content}</p>
                <p
                  style={{
                    fontSize: 10,
                    opacity: 0.5,
                    marginTop: 6,
                    textAlign: msg.role === 'user' ? 'right' : 'left',
                  }}
                >
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </p>
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="chat-message bot" style={{ padding: '14px 18px' }}>
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            style={{
              padding: 12,
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              gap: 8,
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about ISS or news..."
              disabled={isLoading}
              id="chat-input"
              style={{
                flex: 1,
                padding: '12px 16px',
                borderRadius: 12,
                border: '1px solid var(--border-color)',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: 14,
                outline: 'none',
                fontFamily: 'Inter, sans-serif',
                transition: 'border-color 0.2s ease',
              }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--accent-primary)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--border-color)')}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              id="chat-send-btn"
              style={{
                width: 46,
                height: 46,
                borderRadius: 12,
                background: input.trim() ? 'var(--accent-gradient)' : 'var(--bg-card)',
                border: input.trim() ? 'none' : '1px solid var(--border-color)',
                color: input.trim() ? 'white' : 'var(--text-muted)',
                cursor: input.trim() ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                transition: 'all 0.2s ease',
                flexShrink: 0,
              }}
            >
              <IoSend />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
