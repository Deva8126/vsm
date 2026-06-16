const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const { googleEnabled, authClient, sheetId } = require('../config/google');

const LOCAL_DB_PATH = path.join(__dirname, '../../local_database.json');

// Ensure local db exists in fallback mode
function initLocalDb() {
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify([], null, 2));
  }
}

const COLUMNS = [
  'Timestamp',
  'Token No',
  'Visitor Name',
  'Address',
  'Mobile',
  'Purpose',
  'Host Name',
  'ID Type',
  'ID Number',
  'Photo URL',
  'Status',
  'Exit Time'
];

/**
 * Maps a row array from sheets to a visitor object
 */
function mapRowToVisitor(row) {
  return {
    timestamp: row[0] || '',
    tokenNo: row[1] || '',
    visitorName: row[2] || '',
    address: row[3] || '',
    mobile: row[4] || '',
    purpose: row[5] || '',
    hostName: row[6] || '',
    idType: row[7] || '',
    idNumber: row[8] || '',
    photoUrl: row[9] || '',
    status: row[10] || 'Inside',
    exitTime: row[11] || ''
  };
}

/**
 * Maps a visitor object to a row array for sheets
 */
function mapVisitorToRow(visitor) {
  return [
    visitor.timestamp,
    visitor.tokenNo,
    visitor.visitorName,
    visitor.address,
    visitor.mobile,
    visitor.purpose,
    visitor.hostName,
    visitor.idType,
    visitor.idNumber,
    visitor.photoUrl,
    visitor.status,
    visitor.exitTime || ''
  ];
}

/**
 * Check if headers are configured, if not, write them
 */
async function ensureHeaders(sheets) {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: 'Sheet1!A1:L1'
    });
    
    if (!response.data.values || response.data.values.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: 'Sheet1!A1:L1',
        valueInputOption: 'RAW',
        requestBody: {
          values: [COLUMNS]
        }
      });
      console.log('Google Sheets: Setup default headers.');
    }
  } catch (error) {
    console.error('Failed to ensure headers in Google Sheet:', error.message);
  }
}

/**
 * Fetches all visitor records
 * @returns {Promise<Array>} - List of visitor records
 */
async function getAllVisitors() {
  if (googleEnabled) {
    try {
      const sheets = google.sheets({ version: 'v4', auth: authClient });
      await ensureHeaders(sheets);
      
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: sheetId,
        range: 'Sheet1!A2:L'
      });

      const rows = response.data.values || [];
      return rows.map(mapRowToVisitor);
    } catch (error) {
      console.error('Google Sheets fetch failed, falling back to local storage:', error.message);
      return getLocalVisitors();
    }
  } else {
    return getLocalVisitors();
  }
}

/**
 * Adds a new visitor record
 * @param {Object} visitorData - Visitor record data
 * @returns {Promise<Object>} - The created visitor record
 */
async function addVisitor(visitorData) {
  const visitor = {
    timestamp: new Date().toISOString(),
    tokenNo: visitorData.tokenNo,
    visitorName: visitorData.visitorName,
    address: visitorData.address,
    mobile: visitorData.mobile,
    purpose: visitorData.purpose,
    hostName: visitorData.hostName,
    idType: visitorData.idType,
    idNumber: visitorData.idNumber,
    photoUrl: visitorData.photoUrl,
    status: 'Inside',
    exitTime: ''
  };

  if (googleEnabled) {
    try {
      const sheets = google.sheets({ version: 'v4', auth: authClient });
      await ensureHeaders(sheets);
      
      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: 'Sheet1!A2',
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [mapVisitorToRow(visitor)]
        }
      });
      
      console.log(`Saved visitor ${visitor.tokenNo} to Google Sheets`);
      return visitor;
    } catch (error) {
      console.error('Google Sheets append failed, falling back to local storage:', error.message);
      return saveLocalVisitor(visitor);
    }
  } else {
    return saveLocalVisitor(visitor);
  }
}

/**
 * Updates a visitor's checkout details (Exit Time and status)
 * @param {string} tokenNo - The Token Number to exit
 * @param {string} exitTime - ISO exit timestamp
 * @returns {Promise<boolean>} - Whether update succeeded
 */
async function updateVisitorExit(tokenNo, exitTime) {
  if (googleEnabled) {
    try {
      const sheets = google.sheets({ version: 'v4', auth: authClient });
      const visitors = await getAllVisitors();
      
      const idx = visitors.findIndex(v => v.tokenNo === tokenNo);
      if (idx === -1) {
        throw new Error(`Visitor with token ${tokenNo} not found`);
      }

      // Sheet rows are 1-based, headers are row 1, data starts row 2.
      // So index 0 corresponds to row 2.
      const rowIndex = idx + 2;
      
      // Column K is Status, Column L is Exit Time. Let's update Sheet1!K{row}:L{row}
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: `Sheet1!K${rowIndex}:L${rowIndex}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [['Exited', exitTime]]
        }
      });

      console.log(`Updated exit status for ${tokenNo} in Google Sheets`);
      return true;
    } catch (error) {
      console.error('Google Sheets exit update failed, falling back to local storage:', error.message);
      return updateLocalVisitorExit(tokenNo, exitTime);
    }
  } else {
    return updateLocalVisitorExit(tokenNo, exitTime);
  }
}

// Local File Helper functions
function getLocalVisitors() {
  initLocalDb();
  try {
    const data = fs.readFileSync(LOCAL_DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to parse local database:', err.message);
    return [];
  }
}

function saveLocalVisitor(visitor) {
  initLocalDb();
  const visitors = getLocalVisitors();
  visitors.push(visitor);
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(visitors, null, 2));
  return visitor;
}

function updateLocalVisitorExit(tokenNo, exitTime) {
  initLocalDb();
  const visitors = getLocalVisitors();
  const visitorIdx = visitors.findIndex(v => v.tokenNo === tokenNo);
  
  if (visitorIdx === -1) {
    return false;
  }

  visitors[visitorIdx].status = 'Exited';
  visitors[visitorIdx].exitTime = exitTime;
  
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(visitors, null, 2));
  return true;
}

module.exports = {
  getAllVisitors,
  addVisitor,
  updateVisitorExit
};
