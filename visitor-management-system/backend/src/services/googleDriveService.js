const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const { googleEnabled, authClient, driveFolderId } = require('../config/google');

/**
 * Uploads a base64 image to Google Drive or local storage
 * @param {string} base64Data - Base64 encoded image data
 * @param {string} tokenNumber - Token number of the visitor
 * @returns {Promise<string>} - Publicly accessible URL of the uploaded image
 */
async function uploadVisitorPhoto(base64Data, tokenNumber) {
  // Extract base64 content
  const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Invalid base64 image string');
  }
  const buffer = Buffer.from(matches[2], 'base64');
  const filename = `${tokenNumber}_${Date.now()}.jpg`;

  if (googleEnabled && driveFolderId) {
    try {
      const drive = google.drive({ version: 'v3', auth: authClient });

      // Create stream/buffer input for Google Drive API
      const { Readable } = require('stream');
      const mediaStream = new Readable();
      mediaStream.push(buffer);
      mediaStream.push(null);

      const fileMetadata = {
        name: filename,
        parents: [driveFolderId]
      };

      const media = {
        mimeType: 'image/jpeg',
        body: mediaStream
      };

      // Create file in Drive
      const file = await drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, webViewLink'
      });

      const fileId = file.data.id;

      // Make the file publicly accessible
      await drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone'
        }
      });

      // Construct a direct view URL for standard HTML image components
      const directViewUrl = `https://docs.google.com/uc?export=view&id=${fileId}`;
      console.log(`Uploaded photo to Google Drive: ${directViewUrl}`);
      return directViewUrl;
    } catch (error) {
      console.error('Google Drive Upload failed, falling back to local storage:', error.message);
      return saveLocally(buffer, filename);
    }
  } else {
    return saveLocally(buffer, filename);
  }
}

function saveLocally(buffer, filename) {
  const uploadsDir = path.join(__dirname, '../../public/uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const filePath = path.join(uploadsDir, filename);
  fs.writeFileSync(filePath, buffer);
  
  // Return a relative URL. The main app server will serve it statically
  const localUrl = `/uploads/${filename}`;
  console.log(`Saved photo locally: ${localUrl}`);
  return localUrl;
}

module.exports = {
  uploadVisitorPhoto
};
