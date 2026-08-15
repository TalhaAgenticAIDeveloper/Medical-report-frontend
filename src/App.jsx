import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, ShieldCheck, FileText, CheckCircle2, AlertTriangle } from 'lucide-react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import FileUpload from './components/FileUpload';
import ProcessingState from './components/ProcessingState';
import ReportView from './components/ReportView';
import DisclaimerBanner from './components/DisclaimerBanner';
import { 
  checkBackendHealth, 
  uploadReportSession, 
  fetchSessions, 
  fetchSessionDetails, 
  deleteSession 
} from './services/api';

export default function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('healthlens-theme') || 'light';
  });

  const [backendStatus, setBackendStatus] = useState({
    online: false,
    checking: true,
    error: null,
  });

  // Sidebar & Sessions State (Auto-collapsed on mobile devices by default)
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    return typeof window !== 'undefined' ? window.innerWidth > 1024 : true;
  });
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [sessionMessages, setSessionMessages] = useState([]);

  // Report Analysis State
  const [isLoading, setIsLoading] = useState(false);
  const [processingStage, setProcessingStage] = useState(1);
  const [reportResult, setReportResult] = useState(null);
  const [analyzedFileName, setAnalyzedFileName] = useState('');
  const [apiError, setApiError] = useState(null);

  // Apply theme to html root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('healthlens-theme', theme);
  }, [theme]);

  // Initial and periodic backend health check
  const verifyBackend = async () => {
    setBackendStatus((prev) => ({ ...prev, checking: true }));
    const status = await checkBackendHealth();
    setBackendStatus({
      online: status.online,
      checking: false,
      error: status.error || null,
    });
    if (status.online) {
      loadSessionsList();
    }
  };

  const loadSessionsList = async () => {
    const res = await fetchSessions();
    if (res.success) {
      setSessions(res.sessions || []);
    }
  };

  useEffect(() => {
    verifyBackend();
    const interval = setInterval(verifyBackend, 20000);
    return () => clearInterval(interval);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  // Upload and analyze medical report to create new LangGraph session
  const handleAnalyze = async (file) => {
    setApiError(null);
    setIsLoading(true);
    setProcessingStage(1);
    setAnalyzedFileName(file.name);

    if (window.innerWidth <= 1024) {
      setIsSidebarOpen(false);
    }

    // Simulated progress stage timing while waiting for API
    const stage2Timer = setTimeout(() => setProcessingStage(2), 1200);
    const stage3Timer = setTimeout(() => setProcessingStage(3), 2800);

    try {
      const response = await uploadReportSession(file, file.name);

      clearTimeout(stage2Timer);
      clearTimeout(stage3Timer);

      if (response.success) {
        setReportResult(response);
        setActiveSessionId(response.session_id);
        setSessionMessages(response.messages || []);
        loadSessionsList();

        // Trigger celebratory confetti
        try {
          confetti({
            particleCount: 45,
            spread: 60,
            origin: { y: 0.7 },
            colors: ['#0284c7', '#0d9488', '#10b981', '#6366f1'],
          });
        } catch {
          // ignore if canvas not supported
        }
      } else {
        setApiError(response.error || 'Failed to analyze report.');
      }
    } catch (err) {
      clearTimeout(stage2Timer);
      clearTimeout(stage3Timer);
      setApiError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  // Start fresh chat / clear session (Auto-closes sidebar on mobile)
  const handleNewChat = () => {
    setReportResult(null);
    setActiveSessionId(null);
    setSessionMessages([]);
    setAnalyzedFileName('');
    setApiError(null);
    if (window.innerWidth <= 1024) {
      setIsSidebarOpen(false);
    }
  };

  // Switch to an existing session from sidebar (Auto-closes sidebar on mobile)
  const handleSelectSession = async (sessionId) => {
    if (window.innerWidth <= 1024) {
      setIsSidebarOpen(false);
    }
    if (sessionId === activeSessionId) return;
    setIsLoading(true);
    setApiError(null);
    try {
      const res = await fetchSessionDetails(sessionId);
      if (res.success && res.session) {
        const s = res.session;
        setActiveSessionId(s.session_id);
        setAnalyzedFileName(s.filename);
        setSessionMessages(s.messages || []);
        setReportResult({
          success: true,
          explanation: s.explanation,
          extraction_method: s.extraction_method,
          created_at: s.created_at,
        });
      } else {
        setApiError(res.error || 'Failed to load session details.');
      }
    } catch (err) {
      setApiError(err.message || 'Could not retrieve session.');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete a session
  const handleDeleteSession = async (sessionId) => {
    await deleteSession(sessionId);
    setSessions((prev) => prev.filter((s) => s.session_id !== sessionId));
    if (activeSessionId === sessionId) {
      handleNewChat();
    }
  };

  // Appends new chat messages to active session state
  const handleNewMessageAdded = (msg, isAiResponse = false) => {
    setSessionMessages((prev) => {
      // If updating temporary user message with server ID, prevent duplicate
      const filtered = prev.filter((m) => m.id !== msg.id && (!msg.id || m.id !== msg.id));
      return [...filtered, msg];
    });

    // Update message count in local sessions list
    setSessions((prev) =>
      prev.map((s) => {
        if (s.session_id === activeSessionId) {
          return { ...s, message_count: (s.message_count || 1) + 1 };
        }
        return s;
      })
    );
  };

  return (
    <div className={`app-layout ${isSidebarOpen ? 'layout-sidebar-open' : 'layout-sidebar-collapsed'}`}>
      {/* Sidebar for Session Navigation & New Chat */}
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={toggleSidebar}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
      />

      <div className="app-main-wrapper">
        {/* Header with live backend badge, sidebar toggle and theme switch */}
        <Header
          backendStatus={backendStatus}
          theme={theme}
          onToggleTheme={toggleTheme}
          onCheckBackend={verifyBackend}
          onToggleSidebar={toggleSidebar}
        />

        <main className="main-content">
          {!reportResult && !isLoading && (
            <section className="hero-section">
              <div className="hero-pill">
                <Sparkles size={14} />
                <span>LangGraph Medical Translation</span>
              </div>
              <h1 className="hero-title">
                Understand Your <span className="gradient-text">Medical Reports</span> with Ease
              </h1>
              <p className="hero-subtitle">
                Upload your blood tests, pathology labs, or diagnostic summaries in PDF or image format. 
                Get clear medical explanations and chat interactively with your personal AI health assistant.
              </p>
            </section>
          )}

          {/* Backend Offline Warning Banner if disconnected */}
          {!backendStatus.online && !backendStatus.checking && (
            <div className="error-card" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
              <AlertTriangle size={24} className="disclaimer-icon" />
              <div className="error-card-body">
                <h4>FastAPI Backend Server Not Reachable</h4>
                <p>
                  The frontend could not connect to <code>http://127.0.0.1:8000</code>. Please make sure your backend server is running via <code>uvicorn main:app --reload</code> in the Backend folder.
                </p>
              </div>
            </div>
          )}

          {/* API Error Notification */}
          {apiError && (
            <div className="error-card" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
              <AlertTriangle size={24} className="disclaimer-icon" />
              <div className="error-card-body">
                <h4>Notice</h4>
                <p>{apiError}</p>
              </div>
            </div>
          )}

          {/* Main interactive area: Upload vs Processing vs Results */}
          {isLoading ? (
            <ProcessingState currentStage={processingStage} />
          ) : reportResult ? (
            <ReportView
              result={reportResult}
              fileName={analyzedFileName}
              sessionId={activeSessionId}
              messages={sessionMessages}
              onNewMessageAdded={handleNewMessageAdded}
              onReset={handleNewChat}
            />
          ) : (
            <>
              <FileUpload
                onAnalyze={handleAnalyze}
                isLoading={isLoading}
                backendOnline={backendStatus.online}
              />
              <DisclaimerBanner />
            </>
          )}
        </main>

        {/* Footer */}
        <footer className="app-footer">
          <p>
            © {new Date().getFullYear()} HealthLens AI • Educational Medical Report Explainer • Powered by LangGraph & FastAPI
          </p>
        </footer>
      </div>
    </div>
  );
}
