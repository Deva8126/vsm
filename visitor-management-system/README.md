# Visitor Management System (VMS) - SecureGate

A production-ready web application for gate and reception visitor management. Supports live webcam photo capture, printable CR-80 sized passes, analytical dashboards, search logs history, and check-out management. Utilizes Google Sheets and Google Drive for cloud storage with a local fallback for offline development.

---

## Folder Structure

```text
visitor-management-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── google.js        # Google Sheets/Drive JWT auth config
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── visitorController.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── visitorRoutes.js
│   │   ├── services/
│   │   │   ├── googleDriveService.js
│   │   │   └── googleSheetsService.js
│   │   └── index.js             # Express entry point
│   ├── .env.example
│   ├── .env
│   ├── package.json
│   └── local_database.json      # Offline local database fallback
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx
    │   │   ├── VisitorPassPrint.jsx
    │   │   └── WebcamCapture.jsx
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── VisitorEntry.jsx
    │   │   ├── VisitorHistory.jsx
    │   │   ├── VisitorExit.jsx
    │   │   └── Settings.jsx
    │   │   └── Login.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── App.jsx
    │   ├── index.css            # Tailwind directives & print styles
    │   └── main.jsx
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js
    └── index.html
```

---

## Setup Instructions

### Prerequisites
1. **Node.js** (v18 or higher recommended) and **npm** installed on the deployment host.

### Backend Setup
1. Open a terminal in the `backend/` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` from the template:
   ```bash
   cp .env.example .env
   ```
4. Configure environment variables in `.env` (detailed below).
5. Start backend development server:
   ```bash
   npm run dev
   ```
   *The server starts on `http://localhost:5000`.*

### Frontend Setup
1. Open a terminal in the `frontend/` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend Vite server:
   ```bash
   npm run dev
   ```
   *The client starts on `http://localhost:5173`. Access it in the browser to permit webcam access.*

---

## Environment Variables Configuration

Configure the following fields in the `backend/.env` file:

```ini
PORT=5000
JWT_SECRET=your_jwt_signing_key_here
ADMIN_PASSWORD=admin123
RECEPTIONIST_PASSWORD=receptionist123

# GOOGLE INTEGRATION KEYS
# If left blank, VMS automatically runs in local offline fallback database mode.
GOOGLE_SERVICE_ACCOUNT_JSON={"type": "service_account", "project_id": ...}
GOOGLE_SHEET_ID=your_spreadsheet_id
GOOGLE_DRIVE_FOLDER_ID=your_google_drive_folder_id
```

---

## Google Cloud Credentials Integration Workflow

To activate live cloud storage syncing with Google Sheets & Google Drive:

1. **Create a Google Cloud Project**: Go to the [Google Cloud Console](https://console.cloud.google.com/), create a project, and enable the **Google Sheets API** and **Google Drive API**.
2. **Create a Service Account**: Under APIs & Services -> Credentials, create a "Service Account".
3. **Generate Keys**: Create a new key for the service account in **JSON** format. Download the file.
4. **Copy JSON Content**: Open the downloaded JSON file and paste its raw content into `GOOGLE_SERVICE_ACCOUNT_JSON` inside `backend/.env`. (Or supply the filepath path).
5. **Create & Share Google Sheet**: Create an empty spreadsheet. Copy its ID from the URL (the text between `/d/` and `/edit`). Paste it into `GOOGLE_SHEET_ID` in `.env`.
   - **Crucial**: Share this sheet with the service account email (found in the JSON credentials under `client_email`) as an **Editor**.
6. **Create & Share Google Drive Folder**: Create a Google Drive folder where visitor photos will be stored. Copy the folder ID from the URL (the trailing segment). Paste it into `GOOGLE_DRIVE_FOLDER_ID` in `.env`.
   - **Crucial**: Share this folder with the service account email as an **Editor**.

---

## API Documentation

All routes prefix with `/api`.

### Authentication
* **`POST /api/auth/login`**: Sign in as `admin` or `receptionist`.
  * **Payload**: `{"username": "admin", "password": "..."}`
  * **Response**: `{"token": "JWT_STRING", "user": {"username": "admin", "role": "admin"}}`

### Visitors (Requires `Authorization: Bearer <token>` Header)
* **`POST /api/visitors/register`**: Registers a check-in and uploads the snapshot.
  * **Payload**: `{"visitorName": "John Doe", "address": "Acme Corp", "mobile": "9876543210", "purpose": "Meeting", "hostName": "Mr. Smith", "idType": "Aadhaar Card", "idNumber": "1234567890", "photo": "data:image/jpeg;base64,..."}`
  * **Response**: `{"message": "Visitor checked in successfully", "visitor": { "tokenNo": "T001", "visitorName": "John Doe", ... }}`
* **`POST /api/visitors/checkout`**: Marks exit checkout.
  * **Payload**: `{"tokenNo": "T001"}`
  * **Response**: `{"message": "Visitor exited successfully", "tokenNo": "T001", "exitTime": "2026..."}`
* **`GET /api/visitors/history`**: Returns the complete list of visitor logs.
  * **Response**: `[{"tokenNo": "T001", "visitorName": "John Doe", ...}]`
* **`GET /api/visitors/stats`**: Returns analytics metrics.
  * **Response**: `{"summary": {"todayVisitors": 5, "currentInside": 2, ...}, "mostVisitedHosts": [...], "dailyTrends": [...]}`

---

## Independent Deployment Guide

### Backend Deployment (Node/Express API)
1. **Docker Containerization**: Use the following minimal `Dockerfile`:
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY . .
   EXPOSE 5000
   CMD ["node", "src/index.js"]
   ```
2. **Cloud Host**: Deploy to **Render**, **Railway**, **AWS Elastic Beanstalk**, or **Heroku**.
3. Set environment variables on the hosting platform settings dashboard rather than hardcoding `.env`.

### Frontend Deployment (React Single Page App)
1. Build the production build artifact package:
   ```bash
   npm run build
   ```
2. This creates a highly optimized static bundle folder `frontend/dist/`.
3. **Cloud Host**: Upload the `frontend/` folder directly to **Vercel**, **Netlify**, or **GitHub Pages**.
4. Configure rewrite rules for router compatibility (`index.html` fallback for single page routing).
