/**
 * API Service for Medical Report Explainer Backend (LangGraph Powered)
 */

const rawApiUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

/**
 * Check backend health status
 * @returns {Promise<{online: boolean, data?: any, error?: string}>}
 */
export async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      return { online: true, data };
    }
    return { online: false, error: `HTTP ${response.status}: ${response.statusText}` };
  } catch (err) {
    return {
      online: false,
      error: err.name === 'AbortError' ? 'Connection timed out' : (err.message || 'Cannot reach backend server'),
    };
  }
}

/**
 * Upload and analyze a medical report file, creating a LangGraph session
 * @param {File | Blob} file - The medical report file (PDF, PNG, JPG, JPEG)
 * @param {string} [fileName] - Optional filename if passing a Blob
 * @returns {Promise<{success: boolean, session_id?: string, explanation?: string, extraction_method?: string, messages?: Array, filename?: string, error?: string}>}
 */
export async function uploadReportSession(file, fileName) {
  const formData = new FormData();
  if (fileName) {
    formData.append('file', file, fileName);
  } else {
    formData.append('file', file);
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/sessions/upload`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data?.error || `Server responded with error ${response.status}`;
      return { success: false, error: errorMsg };
    }

    return {
      success: true,
      session_id: data.session_id,
      filename: data.filename || fileName || 'Medical Report',
      explanation: data.explanation,
      extraction_method: data.extraction_method || 'direct',
      created_at: data.created_at,
      messages: data.messages || [],
    };
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      return {
        success: false,
        error: 'Unable to connect to the backend server. Please verify that the FastAPI backend is running at ' + API_BASE_URL,
      };
    }
    return {
      success: false,
      error: err.message || 'An unexpected error occurred while communicating with the backend.',
    };
  }
}

/**
 * Send a chat message to the LangGraph session thread
 * @param {string} sessionId - The active session ID
 * @param {string} message - The follow-up question
 * @returns {Promise<{success: boolean, reply?: string, message?: any, all_messages?: Array, error?: string}>}
 */
export async function sendChatMessage(sessionId, message) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data?.error || `Error ${response.status}` };
    }

    return {
      success: true,
      session_id: data.session_id,
      reply: data.reply,
      message: data.message,
      all_messages: data.all_messages,
    };
  } catch (err) {
    return {
      success: false,
      error: err.message || 'Failed to send chat message.',
    };
  }
}

/**
 * Fetch list of all active sessions from backend
 * @returns {Promise<{success: boolean, sessions: Array}>}
 */
export async function fetchSessions() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/sessions`);
    if (response.ok) {
      const data = await response.json();
      return { success: true, sessions: data.sessions || [] };
    }
    return { success: false, sessions: [] };
  } catch {
    return { success: false, sessions: [] };
  }
}

/**
 * Fetch full details and history of a specific session
 * @param {string} sessionId
 * @returns {Promise<{success: boolean, session?: any, error?: string}>}
 */
export async function fetchSessionDetails(sessionId) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}`);
    const data = await response.json();
    if (response.ok) {
      return { success: true, session: data.session };
    }
    return { success: false, error: data.error };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Delete a session by ID
 * @param {string} sessionId
 * @returns {Promise<{success: boolean}>}
 */
export async function deleteSession(sessionId) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}`, {
      method: 'DELETE',
    });
    return { success: response.ok };
  } catch {
    return { success: false };
  }
}

// Backward compatibility alias
export const analyzeReportFile = uploadReportSession;

export { API_BASE_URL };
