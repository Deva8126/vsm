const { google } = require('googleapis');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
const sheetId = process.env.GOOGLE_SHEET_ID;
const driveFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

let googleEnabled = false;
let authClient = null;

if (serviceAccountJson && sheetId) {
  try {
    let credentials;
    if (serviceAccountJson.trim().startsWith('{')) {
      credentials = JSON.parse(serviceAccountJson);
    } else {
      // Treat as file path
      const resolvedPath = path.resolve(serviceAccountJson);
      if (fs.existsSync(resolvedPath)) {
        credentials = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
      }
    }

    if (credentials) {
      authClient = new google.auth.JWT(
        credentials.client_email,
        null,
        credentials.private_key,
        [
          'https://www.googleapis.com/auth/spreadsheets',
          'https://www.googleapis.com/auth/drive'
        ]
      );
      googleEnabled = true;
      console.log('Google API Integration: ENABLED (Credentials successfully configured)');
    } else {
      console.log('Google API Integration: DISABLED (Could not resolve credential file path)');
    }
  } catch (error) {
    console.error('Error configuring Google credentials:', error.message);
    console.log('Google API Integration: DISABLED (Falling back to local simulation)');
  }
} else {
  console.log('Google API Integration: MOCK MODE (GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_SHEET_ID missing, saving to local JSON database)');
}

module.exports = {
  googleEnabled,
  authClient,
  sheetId,
  driveFolderId
};
