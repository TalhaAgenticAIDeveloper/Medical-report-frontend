import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  Image as ImageIcon, 
  X, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  FlaskConical,
  HeartPulse,
  Activity
} from 'lucide-react';
import { SAMPLE_REPORTS, createSampleReportImageFile } from '../data/sampleReports';

const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];
const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export default function FileUpload({ onAnalyze, isLoading, backendOnline }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isGeneratingSample, setIsGeneratingSample] = useState(false);
  const fileInputRef = useRef(null);

  const validateAndSetFile = (file) => {
    setErrorMsg('');
    if (!file) return;

    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setErrorMsg(`Unsupported file format '${ext}'. Please upload a PDF, PNG, JPG, or JPEG file.`);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg('File size exceeds 20 MB limit. Please upload a smaller file.');
      return;
    }

    setSelectedFile(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setErrorMsg('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleLoadSample = async (sample) => {
    try {
      setIsGeneratingSample(true);
      setErrorMsg('');
      const file = await createSampleReportImageFile(sample.text, sample.filename);
      setSelectedFile(file);
    } catch (err) {
      setErrorMsg('Failed to load sample report: ' + err.message);
    } finally {
      setIsGeneratingSample(false);
    }
  };

  const handleSubmit = () => {
    if (!selectedFile) {
      setErrorMsg('Please select or upload a medical report first.');
      return;
    }
    onAnalyze(selectedFile);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isPdf = selectedFile?.name?.toLowerCase().endsWith('.pdf');

  return (
    <div className="upload-card">
      <input
        ref={fileInputRef}
        type="file"
        id="medical-file-input"
        accept=".pdf,.png,.jpg,.jpeg"
        onChange={handleChange}
        style={{ display: 'none' }}
      />

      {!selectedFile ? (
        <div
          className={`dropzone ${dragActive ? 'active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="dropzone-icon-circle">
            <UploadCloud size={36} />
          </div>
          <h3 className="dropzone-title">Upload Your Medical Report</h3>
          <p className="dropzone-subtitle">
            Drag and drop your PDF lab report or image (PNG, JPG) here, or browse from your computer.
          </p>

          <div className="format-tags">
            <span className="format-tag">PDF (Text & Scanned)</span>
            <span className="format-tag">PNG</span>
            <span className="format-tag">JPG / JPEG</span>
            <span className="format-tag">MAX 20MB</span>
          </div>
        </div>
      ) : (
        <div className="file-selected-box">
          <div className="file-info-group">
            <div className="file-icon-badge">
              {isPdf ? <FileText size={28} /> : <ImageIcon size={28} />}
            </div>
            <div className="file-meta">
              <h4 title={selectedFile.name}>{selectedFile.name}</h4>
              <p>{formatFileSize(selectedFile.size)} • Ready for analysis</p>
            </div>
          </div>
          <button
            className="remove-file-btn"
            onClick={handleRemoveFile}
            title="Remove file"
            disabled={isLoading}
          >
            <X size={20} />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="error-card" style={{ marginTop: '1.25rem' }}>
          <div className="error-card-body">
            <h4>Upload Notice</h4>
            <p>{errorMsg}</p>
          </div>
        </div>
      )}

      <div className="upload-actions-bar">
        {/* Sample Reports Quick-Select */}
        <div className="samples-bar">
          <span className="samples-label">Test with sample report:</span>
          <button
            type="button"
            className="sample-chip"
            onClick={() => handleLoadSample(SAMPLE_REPORTS[0])}
            disabled={isLoading || isGeneratingSample}
            title="Complete Blood Count sample report"
          >
            <HeartPulse size={14} /> CBC Blood Test
          </button>
          <button
            type="button"
            className="sample-chip"
            onClick={() => handleLoadSample(SAMPLE_REPORTS[1])}
            disabled={isLoading || isGeneratingSample}
            title="Lipid / Cholesterol sample report"
          >
            <Activity size={14} /> Lipid Profile
          </button>
          <button
            type="button"
            className="sample-chip"
            onClick={() => handleLoadSample(SAMPLE_REPORTS[2])}
            disabled={isLoading || isGeneratingSample}
            title="Liver Function Panel sample report"
          >
            <FlaskConical size={14} /> Liver Function
          </button>
        </div>

        {/* Primary CTA */}
        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={!selectedFile || isLoading || isGeneratingSample}
        >
          <Sparkles size={18} />
          <span>Explain Report</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
