const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const stream = require('stream');
const { v4: uuidv4 } = require('uuid');
const winston = require('winston');

const pipeline = promisify(stream.pipeline);
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');
const MAX_FILE_SIZE = 1024 * 1024 * 1024; // 1GB

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Process file upload with streaming
 * @param {Object} file - Multer file object
 * @param {Object} options - Upload options
 * @returns {Promise<Object>} - Upload result
 */
async function processFileUpload(file, options = {}) {
  const { maxSize = MAX_FILE_SIZE } = options;
  const fileId = uuidv4();
  const fileExt = path.extname(file.originalname);
  const fileName = `${fileId}${fileExt}`;
  const filePath = path.join(UPLOAD_DIR, fileName);
  
  try {
    // Check file size
    if (file.size > maxSize) {
      throw new Error(`File size exceeds maximum allowed size of ${maxSize} bytes`);
    }

    // Process file stream
    await pipeline(
      file.stream,
      fs.createWriteStream(filePath)
    );

    return {
      success: true,
      fileId,
      fileName: file.originalname,
      filePath,
      size: file.size,
      mimeType: file.mimetype
    };
  } catch (error) {
    // Clean up if file was partially uploaded
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    logger.error('File upload failed:', error);
    throw error;
  }
}

/**
 * Remove uploaded file
 * @param {string} filePath - Path to the file to remove
 */
function removeUploadedFile(filePath) {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

module.exports = {
  processFileUpload,
  removeUploadedFile,
  UPLOAD_DIR,
  MAX_FILE_SIZE
};
