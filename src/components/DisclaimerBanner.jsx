import React from 'react';
import { AlertCircle, ShieldAlert } from 'lucide-react';

export default function DisclaimerBanner({ compact = false }) {
  if (compact) {
    return (
      <div className="disclaimer-banner" style={{ padding: '0.75rem 1rem', marginTop: '1rem' }}>
        <ShieldAlert size={18} className="disclaimer-icon" />
        <div className="disclaimer-text">
          <p style={{ fontSize: '0.8rem' }}>
            <strong>Educational use only:</strong> This tool explains medical terms and results in plain language. It is NOT a medical diagnosis or medical advice. Always consult your doctor.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="disclaimer-banner">
      <AlertCircle size={22} className="disclaimer-icon" />
      <div className="disclaimer-text">
        <h4>Important Educational & Safety Disclaimer</h4>
        <p>
          This application uses AI to help you understand medical terminology and numbers in your lab reports. It does <strong>not</strong> provide medical diagnoses, treatment plans, or clinical evaluations. Always review your laboratory findings directly with a licensed physician or healthcare provider.
        </p>
      </div>
    </div>
  );
}
