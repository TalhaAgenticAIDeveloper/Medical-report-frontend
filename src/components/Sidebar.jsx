import React from 'react';
import { 
  PlusCircle, 
  MessageSquare, 
  FileText, 
  Trash2, 
  PanelLeftClose, 
  PanelLeft, 
  Activity,
  Sparkles,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({
  isOpen,
  onToggle,
  sessions = [],
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
}) {
  const formatTime = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();
      
      const yesterday = new Date();
      yesterday.setDate(now.getDate() - 1);
      const isYesterday = date.toDateString() === yesterday.toDateString();

      const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      if (isToday) return `Today, ${timeStr}`;
      if (isYesterday) return `Yesterday, ${timeStr}`;
      
      return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${timeStr}`;
    } catch {
      return '';
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="sidebar-backdrop" 
          onClick={onToggle}
          aria-label="Close sidebar overlay"
        />
      )}

      <aside className={`app-sidebar ${isOpen ? 'sidebar-open' : 'sidebar-collapsed'}`}>
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-icon-wrapper-sm">
              <Activity size={18} className="brand-pulse-icon" />
            </div>
            <span className="sidebar-title">HealthLens AI</span>
          </div>
          <button 
            className="sidebar-toggle-btn" 
            onClick={onToggle}
            title={isOpen ? "Collapse sidebar" : "Expand sidebar"}
            aria-label="Toggle sidebar"
          >
            {isOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
          </button>
        </div>

        {/* New Chat / Upload New Report Action */}
        <div className="sidebar-action-container">
          <button 
            className="btn-new-chat" 
            onClick={onNewChat}
            id="btn-new-chat"
            title="Upload a new report and start a fresh session"
          >
            <PlusCircle size={18} className="new-chat-icon" />
            <span className="new-chat-text">New Report Chat</span>
          </button>
        </div>

        {/* Sessions List */}
        <div className="sidebar-sessions-section">
          <div className="sessions-section-label">
            <span>Recent Reports</span>
            {sessions.length > 0 && <span className="sessions-count">{sessions.length}</span>}
          </div>

          <div className="sessions-scroll-list">
            {sessions.length === 0 ? (
              <div className="empty-sessions-hint">
                <FileText size={28} className="hint-icon" />
                <p>No previous reports</p>
                <span>Upload a report to start your first session.</span>
              </div>
            ) : (
              sessions.map((sess) => {
                const isActive = sess.session_id === activeSessionId;
                return (
                  <div
                    key={sess.session_id}
                    className={`session-item ${isActive ? 'session-item-active' : ''}`}
                    onClick={() => onSelectSession(sess.session_id)}
                  >
                    <div className="session-item-icon">
                      <MessageSquare size={16} />
                    </div>

                    <div className="session-item-details">
                      <p className="session-item-name" title={sess.filename}>
                        {sess.filename || 'Medical Report'}
                      </p>
                      <span className="session-item-meta">
                        {formatTime(sess.created_at)} • {sess.message_count || 1} msgs
                      </span>
                    </div>

                    <button
                      className="session-delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(sess.session_id);
                      }}
                      title="Remove this session"
                      aria-label="Delete session"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Sidebar Footer info */}
        <div className="sidebar-footer">
          <div className="sidebar-pill">
            <Sparkles size={13} />
            <span>LangGraph Engine v2.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
