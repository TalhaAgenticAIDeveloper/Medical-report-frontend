import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Copy, 
  Check, 
  Printer, 
  RotateCcw, 
  FileCheck2, 
  Eye, 
  FileSpreadsheet, 
  AlertCircle,
  HelpCircle,
  Stethoscope,
  MessageSquareText,
  FileText,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import DisclaimerBanner from './DisclaimerBanner';
import ReportChat from './ReportChat';

export default function ReportView({ 
  result, 
  fileName, 
  sessionId,
  messages = [],
  onNewMessageAdded,
  onReset 
}) {
  const [activeTab, setActiveTab] = useState('explanation'); // 'explanation' | 'chat'
  const [copied, setCopied] = useState(false);

  const { explanation, extraction_method = 'direct' } = result || {};

  const handleCopy = async () => {
    if (!explanation) return;
    try {
      await navigator.clipboard.writeText(explanation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Label formatting for extraction method
  const methodLabel = extraction_method === 'ocr' ? 'OCR Engine (Tesseract)' : 'Direct PDF Parser';
  const followUpCount = messages.filter((m) => !m.is_report_summary).length;

  return (
    <div className="report-container">
      {/* Report Header Card */}
      <div className="report-header-card">
        <div className="report-meta-info">
          <h2>Medical Explanation Report</h2>
          <div className="report-badge-group">
            <span className="method-badge">
              <FileCheck2 size={13} />
              {fileName || 'Medical Report'}
            </span>
            <span className="method-badge" style={{ background: 'var(--secondary-light)', color: 'var(--secondary)', borderColor: 'rgba(13,148,136,0.3)' }}>
              <Eye size={13} />
              Extraction: {methodLabel}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="report-action-buttons">
          <button 
            className="btn-secondary" 
            onClick={handleCopy}
            title="Copy explanation text"
          >
            {copied ? <Check size={16} color="var(--success)" /> : <Copy size={16} />}
            <span>{copied ? 'Copied!' : 'Copy Text'}</span>
          </button>

          <button 
            className="btn-secondary" 
            onClick={handlePrint}
            title="Print or Save as PDF"
          >
            <Printer size={16} />
            <span>Print / PDF</span>
          </button>

          <button 
            className="btn-primary" 
            onClick={onReset}
            style={{ padding: '0.75rem 1.25rem', fontSize: '0.9rem' }}
          >
            <RotateCcw size={16} />
            <span>New Report</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs: Breakdown vs Interactive Chat */}
      <div className="view-mode-tabs">
        <button
          className={`tab-button ${activeTab === 'explanation' ? 'tab-button-active' : ''}`}
          onClick={() => setActiveTab('explanation')}
        >
          <FileText size={17} />
          <span>Report Breakdown</span>
        </button>

        <button
          className={`tab-button ${activeTab === 'chat' ? 'tab-button-active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          <MessageSquareText size={17} />
          <span>Ask AI Questions</span>
          {followUpCount > 0 && (
            <span className="tab-pill-badge">{followUpCount}</span>
          )}
        </button>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'explanation' ? (
        <div className="markdown-content-card">
          <div className="report-body">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                h2: ({ node, ...props }) => {
                  const text = props.children?.toString() || '';
                  let icon = <FileSpreadsheet size={20} />;
                  if (text.toLowerCase().includes('summary')) icon = <FileCheck2 size={20} />;
                  if (text.toLowerCase().includes('finding')) icon = <ActivityIcon size={20} />;
                  if (text.toLowerCase().includes('mean') || text.toLowerCase().includes('result')) icon = <HelpCircle size={20} />;
                  if (text.toLowerCase().includes('discuss') || text.toLowerCase().includes('doctor')) icon = <Stethoscope size={20} />;
                  if (text.toLowerCase().includes('note') || text.toLowerCase().includes('disclaimer')) icon = <AlertCircle size={20} />;

                  return (
                    <h2>
                      {icon}
                      <span>{props.children}</span>
                    </h2>
                  );
                },
                li: ({ node, ...props }) => {
                  return (
                    <li>
                      <span>{props.children}</span>
                    </li>
                  );
                },
                table: ({ node, ...props }) => (
                  <div className="table-responsive-container">
                    <div className="table-scroll-hint">
                      <span>Swipe horizontally to view full table →</span>
                    </div>
                    <table {...props} />
                  </div>
                ),
              }}
            >
              {explanation || 'No explanation generated.'}
            </ReactMarkdown>
          </div>

          {/* Interactive Chat CTA Banner */}
          <div className="chat-cta-box" onClick={() => setActiveTab('chat')}>
            <div className="chat-cta-text">
              <Sparkles size={20} className="cta-icon" />
              <div>
                <h4>Have questions about these test results?</h4>
                <p>Chat interactively with our LangGraph AI to clarify medical terms or findings.</p>
              </div>
            </div>
            <button className="btn-chat-cta">
              <span>Start Chatting</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Disclaimer Footer */}
          <DisclaimerBanner compact />
        </div>
      ) : (
        <ReportChat
          sessionId={sessionId}
          fileName={fileName}
          messages={messages}
          onNewMessageAdded={onNewMessageAdded}
        />
      )}
    </div>
  );
}

function ActivityIcon(props) {
  return <FileCheck2 {...props} />;
}
