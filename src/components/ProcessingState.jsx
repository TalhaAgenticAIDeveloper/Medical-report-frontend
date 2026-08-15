import React, { useEffect, useState } from 'react';
import { FileSearch, Sparkles, Brain, Check, FileCheck } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Validating & Uploading', desc: 'Securely transmitting your document' },
  { id: 2, title: 'Extracting Medical Text', desc: 'Running PyMuPDF parsing & Tesseract OCR' },
  { id: 3, title: 'Synthesizing Explanation', desc: 'Groq AI generating patient-friendly breakdown' },
];

const HEALTH_TIPS = [
  "Tip: Writing down specific questions before your doctor appointment helps you get the most out of your visit.",
  "Did you know? Reference ranges can vary slightly between different laboratories based on equipment.",
  "AI explanations simplify clinical language to help you have informed conversations with your physician.",
];

export default function ProcessingState({ currentStage = 2 }) {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % HEALTH_TIPS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const progressPercentage = ((currentStage - 0.5) / STEPS.length) * 100;

  return (
    <div className="processing-card">
      <div className="pulse-spinner"></div>
      
      <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.5rem' }}>
        Analyzing Medical Report...
      </h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
        Please wait while we process your test results and translate clinical terms into plain English.
      </p>

      {/* Stepper */}
      <div className="stepper-container">
        <div 
          className="stepper-progress-line" 
          style={{ width: `${Math.min(100, Math.max(10, progressPercentage))}%` }}
        ></div>

        {STEPS.map((step) => {
          const isCompleted = currentStage > step.id;
          const isActive = currentStage === step.id;

          return (
            <div 
              key={step.id} 
              className={`step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
            >
              <div className="step-circle">
                {isCompleted ? <Check size={18} /> : step.id}
              </div>
              <div className="step-label">{step.title}</div>
            </div>
          );
        })}
      </div>

      {/* Rotating Health Tip */}
      <div 
        style={{
          marginTop: '2rem',
          padding: '1rem 1.5rem',
          background: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-md)',
          maxWidth: '520px',
          border: '1px solid var(--glass-border)',
        }}
      >
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
          💡 {HEALTH_TIPS[tipIndex]}
        </p>
      </div>
    </div>
  );
}
