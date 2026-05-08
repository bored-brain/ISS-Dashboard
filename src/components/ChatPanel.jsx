import { useState, useRef, useEffect } from 'react';
import { IoSend, IoTrash, IoRocket, IoChatbubbleEllipses } from 'react-icons/io5';
import useChat from '../hooks/useChat';

export default function ChatPanel() {
  const {
    messages,
    isLoading,
    sendMessage,
    clearChat,
  } = useChat();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      sendMessage(input);
      setInput('');
    }
  };

  const suggestions = [
    'Where is the ISS?',
    'How fast is it going?',
    'Who is in space?',
    'Show me news headlines',
  ];

  return (
    <div
      className="glass-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 120px)',
        maxHeight: 700,
        overflow: 'hidden',
        padding: 0,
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
          flexShrink: 0,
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
          <IoChatbubbleEllipses style={{ color: 'white', fontSize: 18 }} />
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ color: 'white', fontSize: 15, fontWeight: 700 }}>AI Assistant</h3>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>Ask from dashboard data only</p>
        </div>
        <button
          onClick={clearChat}
          title="Clear chat"
          id="chat-clear-btn"
          style={{
            background: 'rgba(255,255,255,0.15)',
            border: 'none',
            borderRadius: 8,
            padding: '6px 12px',
            cursor: 'pointer',
            color: 'white',
            fontSize: 12,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <IoTrash style={{ fontSize: 14 }} /> Clear
        </button>
      </div>

      {/* Messages area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-muted)' }}>
            <IoRocket style={{ fontSize: 36, marginBottom: 10, opacity: 0.4 }} />
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>
              Space AI Assistant
            </p>
            <p style={{ fontSize: 12, lineHeight: 1.6, marginBottom: 16 }}>
              Ask about ISS position, speed, astronauts, or news articles.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {suggestions.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 8,
                    padding: '7px 12px',
                    color: 'var(--text-secondary)',
                    fontSize: 12,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-primary)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`chat-message ${msg.role === 'user' ? 'user' : 'bot'}`}>
            <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{msg.content}</p>
            <p style={{ fontSize: 10, opacity: 0.5, marginTop: 5, textAlign: msg.role === 'user' ? 'right' : 'left' }}>
              {new Date(msg.timestamp).toLocaleTimeString()}
            </p>
          </div>
        ))}

        {isLoading && (
          <div className="chat-message bot" style={{ padding: '14px 18px' }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginRight: 8 }}>Assistant is typing...</span>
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
          flexShrink: 0,
        }}
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask from dashboard data only"
          disabled={isLoading}
          id="chat-input"
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: 10,
            border: '1px solid var(--border-color)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            fontSize: 13,
            outline: 'none',
            fontFamily: 'Inter, sans-serif',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--accent-primary)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--border-color)')}
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          id="chat-send-btn"
          style={{
            padding: '10px 16px',
            borderRadius: 10,
            background: input.trim() ? 'var(--accent-gradient)' : 'var(--bg-card)',
            border: input.trim() ? 'none' : '1px solid var(--border-color)',
            color: input.trim() ? 'white' : 'var(--text-muted)',
            cursor: input.trim() ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            fontWeight: 600,
            transition: 'all 0.2s ease',
            flexShrink: 0,
          }}
        >
          <IoSend /> Send
        </button>
      </form>
    </div>
  );
}
