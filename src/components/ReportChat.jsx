import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Copy, 
  Check, 
  HelpCircle, 
  AlertCircle,
  FileCheck2,
  Stethoscope,
  Activity,
  ArrowDown
} from 'lucide-react';
import { sendChatMessage } from '../services/api';

const QUICK_SUGGESTIONS = [
  "What are the most critical findings in this report?",
  "Are any values dangerously high or low?",
  "What questions should I ask my doctor at my next visit?",
  "Can you explain the medical terms in simple words?",
  "What do these markers generally indicate in the body?"
];

export default function ReportChat({
  sessionId,
  fileName,
  messages = [],
  onNewMessageAdded,
}) {
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  const handleCopyText = async (text, id) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy chat text:', err);
    }
  };

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text || isSending || !sessionId) return;

    setInputText('');
    setChatError(null);
    setIsSending(true);

    // Optimistically add user message
    const tempUserMsg = {
      id: `temp_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    onNewMessageAdded(tempUserMsg);

    try {
      const response = await sendChatMessage(sessionId, text);
      if (response.success && response.message) {
        onNewMessageAdded(response.message, true);
      } else {
        setChatError(response.error || 'Failed to get answer from AI.');
      }
    } catch (err) {
      setChatError(err.message || 'Error communicating with AI assistant.');
    } finally {
      setIsSending(false);
      // Re-focus input
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Filter messages to show in the conversational feed (excluding the large initial full report summary)
  const conversationMessages = messages.filter((m) => !m.is_report_summary);

  return (
    <div className="report-chat-container">
      {/* Chat Header */}
      <div className="chat-header-banner">
        <div className="chat-header-info">
          <div className="chat-avatar-bot">
            <Bot size={20} />
          </div>
          <div>
            <h3>Interactive Medical Assistant</h3>
            <p>
              Answering questions specifically grounded in: <strong>{fileName || 'Uploaded Report'}</strong>
            </p>
          </div>
        </div>
        <div className="grounding-badge">
          <Sparkles size={13} />
          <span>Report Grounded</span>
        </div>
      </div>

      {/* Suggested Quick Questions */}
      {conversationMessages.length === 0 && (
        <div className="quick-suggestions-panel">
          <div className="suggestions-label">
            <HelpCircle size={14} />
            <span>Suggested questions about your report:</span>
          </div>
          <div className="suggestions-chips-wrapper">
            {QUICK_SUGGESTIONS.map((suggestion, idx) => (
              <button
                key={idx}
                className="suggestion-chip"
                onClick={() => handleSendMessage(suggestion)}
                disabled={isSending}
              >
                <span>{suggestion}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages Feed */}
      <div className="chat-messages-feed">
        {conversationMessages.length === 0 ? (
          <div className="chat-welcome-box">
            <div className="welcome-icon-box">
              <Stethoscope size={32} />
            </div>
            <h4>Ask anything about your results</h4>
            <p>
              You can ask for simplified explanations of complex terms, what specific numbers mean,
              or what clarifying questions you should bring to your doctor.
            </p>
          </div>
        ) : (
          conversationMessages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id || index}
                className={`chat-message-row ${isUser ? 'chat-row-user' : 'chat-row-assistant'}`}
              >
                <div className="chat-avatar">
                  {isUser ? <User size={18} /> : <Bot size={18} />}
                </div>

                <div className="chat-bubble-card">
                  <div className="chat-bubble-header">
                    <span className="chat-sender-name">
                      {isUser ? 'You' : 'HealthLens Medical AI'}
                    </span>
                    {!isUser && (
                      <button
                        className="btn-copy-bubble"
                        onClick={() => handleCopyText(msg.content, msg.id || index)}
                        title="Copy answer"
                      >
                        {copiedId === (msg.id || index) ? (
                          <Check size={13} color="var(--success)" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                    )}
                  </div>

                  <div className="chat-bubble-body">
                    {isUser ? (
                      <p>{msg.content}</p>
                    ) : (
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          table: ({ node, ...props }) => (
                            <div className="table-responsive-container">
                              <table {...props} />
                            </div>
                          ),
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {isSending && (
          <div className="chat-message-row chat-row-assistant">
            <div className="chat-avatar">
              <Bot size={18} />
            </div>
            <div className="chat-bubble-card typing-bubble">
              <div className="typing-indicator">
                <span />
                <span />
                <span />
              </div>
              <span className="typing-text">Analyzing your question with report findings...</span>
            </div>
          </div>
        )}

        {/* Chat Error Notice */}
        {chatError && (
          <div className="chat-inline-error">
            <AlertCircle size={16} />
            <span>{chatError}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="chat-input-bar">
        <form
          className="chat-input-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
        >
          <input
            ref={inputRef}
            type="text"
            className="chat-text-input"
            placeholder="Ask a question about this report (e.g., 'What does high WBC mean?')..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending}
          />
          <button
            type="submit"
            className="chat-send-btn"
            disabled={!inputText.trim() || isSending}
            title="Send message"
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </form>
        <p className="chat-disclaimer-sub">
          Educational AI • Always discuss lab findings and health decisions directly with your doctor.
        </p>
      </div>
    </div>
  );
}
