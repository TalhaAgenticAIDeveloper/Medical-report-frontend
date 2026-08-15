# HealthLens AI - Frontend

A standalone, modern, and patient-centric React application for the **Medical Report Explainer** system. It allows users to upload PDF or image laboratory reports (PNG, JPG, JPEG) and view clear, compassionate, and structured AI-generated medical explanations.

---

## 🌟 Key Features

- **Modern & Responsive UI**: Clean healthcare design system with glassmorphism, fluid typography (*Outfit* & *Plus Jakarta Sans*), and dark/light mode toggle.
- **Live Backend Health Monitor**: Automatically checks and displays the connection status of the FastAPI backend.
- **Drag & Drop Upload Zone**: Client-side validation for file formats (`.pdf`, `.png`, `.jpg`, `.jpeg`) and file sizes (up to 20MB).
- **1-Click Sample Reports**: Built-in realistic test reports (CBC Blood Count, Lipid Profile, Liver Panel) to test without having a physical file.
- **Multi-Phase Stepper**: Visual progress tracker during upload, OCR extraction, and AI processing.
- **Structured Report Breakdown**: Markdown-formatted results with custom callouts, test parameters, and doctor appointment checklist.
- **Action Tools**: Copy explanation to clipboard, print / PDF export layout, and quick reset.

---

## 🛠️ Prerequisites

- **Node.js**: `v18.0.0` or higher (tested with `v24.x`)
- **npm**: `v9.0.0` or higher

---

## 🚀 Getting Started

### 1. Navigate to the Frontend directory
```bash
cd Frontend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` (already created by default):
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### 4. Run the Development Server
```bash
npm run dev
```
The application will be accessible at `http://localhost:5173`.

### 5. Build for Production
```bash
npm run build
```
The compiled assets will be placed in the `dist/` directory.

---

## 📁 Project Structure

```
Frontend/
├── .env                  # Environment configuration
├── .env.example          # Template environment file
├── .gitignore            # Git ignore rules
├── index.html            # Application entry HTML & Google Fonts
├── package.json          # Dependencies and scripts
├── vite.config.js        # Vite build & server configuration
├── README.md             # Frontend documentation
└── src/
    ├── App.jsx           # Main application state and layout
    ├── main.jsx          # React DOM root mounting
    ├── index.css         # Complete vanilla CSS design system
    ├── components/
    │   ├── Header.jsx           # Navbar with backend health & theme switcher
    │   ├── FileUpload.jsx       # Drag & drop upload + sample presets
    │   ├── ProcessingState.jsx  # Multi-step progress animation
    │   ├── ReportView.jsx       # Results renderer with Markdown & print tools
    │   └── DisclaimerBanner.jsx # Medical educational disclaimers
    ├── data/
    │   └── sampleReports.js     # Realistic sample medical lab reports
    └── services/
        └── api.js               # Backend API integration service
```

---

## 🔗 Connecting to the Backend

Make sure the FastAPI backend is running simultaneously on `http://127.0.0.1:8000`:
```bash
# In Backend/
.\venv\Scripts\activate
uvicorn main:app --reload
```
The frontend top-bar will automatically detect the backend and switch the status badge to **Backend Live** (green pulse).
