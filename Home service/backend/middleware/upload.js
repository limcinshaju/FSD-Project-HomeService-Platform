const multer = require('multer');
const path = require('path');

// Ensure uploads directory exists
const fs = require('fs');
const uploadDir = 'uploads/';

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('📁 Uploads directory created');
}

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Sanitize filename
    const originalName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const timestamp = Date.now();
    const random = Math.round(Math.random() * 1E9);
    const ext = path.extname(originalName).toLowerCase();
    
    // Create filename: fieldname-timestamp-random.extension
    const filename = `${file.fieldname}-${timestamp}-${random}${ext}`;
    cb(null, filename);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Allowed file types and their MIME types
  const allowedTypes = {
    'application/pdf': '.pdf',
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/jpg': ['.jpg', '.jpeg'],
    'image/png': '.png',
    'image/webp': '.webp'
  };

  // Check MIME type
  const mimeType = file.mimetype.toLowerCase();
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes[mimeType]) {
    // If MIME type has specific extensions, check them
    const allowedExts = Array.isArray(allowedTypes[mimeType]) 
      ? allowedTypes[mimeType] 
      : [allowedTypes[mimeType]];
    
    if (allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file extension for ${mimeType}. Allowed: ${allowedExts.join(', ')}`), false);
    }
  } else {
    cb(new Error(`Invalid file type. Allowed: PDF, JPG, JPEG, PNG, WebP`), false);
  }
};

// Configure multer with better error handling
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
    files: 1, // Max 1 file
    fields: 20 // Max 20 fields
  },
  fileFilter: fileFilter
});

// Custom middleware for better error handling
const handleUpload = (fieldName) => {
  return (req, res, next) => {
    const uploadMiddleware = upload.single(fieldName);
    
    uploadMiddleware(req, res, function(err) {
      if (err) {
        // Handle multer errors
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
              success: false,
              message: 'File too large. Maximum size is 5MB'
            });
          }
          if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
              success: false,
              message: 'Too many files. Maximum 1 file allowed'
            });
          }
          return res.status(400).json({
            success: false,
            message: `Upload error: ${err.message}`
          });
        }
        
        // Handle other errors
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload failed'
        });
      }
      
      // Check if file was uploaded
      if (!req.file && req.method === 'POST') {
        return res.status(400).json({
          success: false,
          message: `Please upload a ${fieldName} file`
        });
      }
      
      // Add file info to request
      if (req.file) {
        req.file.url = `/uploads/${req.file.filename}`;
        console.log('📄 File uploaded:', {
          originalname: req.file.originalname,
          filename: req.file.filename,
          size: req.file.size,
          mimetype: req.file.mimetype,
          url: req.file.url
        });
      }
      
      next();
    });
  };
};

// Export both multer instance and custom handler
module.exports = {
  upload,
  handleUpload,
  uploadSingle: (fieldName) => upload.single(fieldName),
  uploadMultiple: (fieldName, maxCount) => upload.array(fieldName, maxCount),
  uploadFields: (fields) => upload.fields(fields)
};