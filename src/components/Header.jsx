import React from 'react';
import { Activity, Moon, Sun, ShieldCheck, Wifi, WifiOff, RefreshCw, Menu } from 'lucide-react';

export default function Header({ backendStatus, theme, onToggleTheme, onCheckBackend, onToggleSidebar }) {
  return (
    <header className="app-header">
      <div className="header-inner">
        {/* Left: Sidebar Toggle & Brand */}
        <div className="header-left-group">
          {onToggleSidebar && (
            <button
              className="btn-header-sidebar-toggle"
              onClick={onToggleSidebar}
              title="Toggle sidebar history"
              aria-label="Toggle sessions sidebar"
            >
              <Menu size={20} />
            </button>
          )}
          <div className="brand-container" onClick={() => window.location.reload()} title="HealthLens AI">
            <div className="brand-icon-wrapper">
              <Activity size={24} strokeWidth={2.5} />
            </div>
            <div className="brand-text">
              <h1>HealthLens AI</h1>
              <p>Medical Report Explainer</p>
            </div>
          </div>
        </div>

        {/* Status & Actions */}
        <div className="header-actions">
          {/* Backend Connection Status */}
          <div 
            className={`health-badge ${backendStatus.online ? 'online' : backendStatus.checking ? 'checking' : 'offline'}`}
            title={backendStatus.online ? 'FastAPI Backend Connected' : (backendStatus.error || 'Backend Offline')}
            onClick={onCheckBackend}
            style={{ cursor: 'pointer' }}
          >
            <span className="pulse-dot"></span>
            <span>
              {backendStatus.checking ? 'Checking...' : backendStatus.online ? 'Backend Live' : 'Backend Offline'}
            </span>
            <RefreshCw size={12} style={{ opacity: 0.7, marginLeft: 2 }} />
          </div>

          {/* Theme Toggle Button */}
          <button 
            className="theme-btn" 
            onClick={onToggleTheme}
            aria-label="Toggle Theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
