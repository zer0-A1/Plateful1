/**
 * Upload Middleware
 * File upload handling using Multer
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * Ensure upload directories exist
 */
const ensureUploadDirs = () => {
  const dirs = [
    'uploads',
    'uploads/avatars',
    'uploads/videos',
    'uploads/images',
    'uploads/temp',
  ];

  dirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`📁 Created directory: ${dir}`);
    }
  });
};

// Create directories on startup
ensureUploadDirs();

/**
 * Storage configuration for avatars
 */
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${uniqueSuffix}${ext}`);
  },
});

/**
 * Storage configuration for general images
 */
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/images');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `image-${uniqueSuffix}${ext}`);
  },
});

/**
 * Storage configuration for videos
 */
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/videos');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `video-${uniqueSuffix}${ext}`);
  },
});

/**
 * Memory storage (for processing before saving)
 */
const memoryStorage = multer.memoryStorage();

/**
 * File filter for images
 */
const imageFileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpeg, jpg, png, gif, webp) are allowed!'));
  }
};

/**
 * File filter for videos
 */
const videoFileFilter = (req, file, cb) => {
  const allowedTypes = /mp4|mov|avi|mkv|webm/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only video files (mp4, mov, avi, mkv, webm) are allowed!'));
  }
};

/**
 * Upload configurations
 */

// Avatar upload (single file, max 5MB)
const uploadAvatar = multer({
  storage: avatarStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: imageFileFilter,
}).single('avatar');

// Image upload (single file, max 10MB)
const uploadImage = multer({
  storage: imageStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: imageFileFilter,
}).single('image');

// Multiple images upload (max 10 files, 5MB each)
const uploadImages = multer({
  storage: imageStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
  },
  fileFilter: imageFileFilter,
}).array('images', 10);

// Video upload (single file, max 100MB)
const uploadVideo = multer({
  storage: videoStorage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
  fileFilter: videoFileFilter,
}).single('video');

// Memory upload for processing
const uploadToMemory = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
}).single('file');

/**
 * Middleware to handle multer errors
 */
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer-specific errors
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size is too large',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files uploaded',
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field in file upload',
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  } else if (err) {
    // Other errors (like file type errors)
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
  next();
};

/**
 * Delete uploaded file (cleanup)
 */
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`🗑️  Deleted file: ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error.message);
    return false;
  }
};

/**
 * Delete multiple files
 */
const deleteFiles = (filePaths) => {
  if (!Array.isArray(filePaths)) {
    return false;
  }

  let deletedCount = 0;
  filePaths.forEach((filePath) => {
    if (deleteFile(filePath)) {
      deletedCount++;
    }
  });

  return deletedCount;
};

/**
 * Get file size in human-readable format
 */
const getFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Validate image dimensions
 */
const validateImageDimensions = (file, maxWidth, maxHeight) => {
  return new Promise((resolve, reject) => {
    const img = require('image-size');
    
    try {
      const dimensions = img(file.path);
      
      if (dimensions.width > maxWidth || dimensions.height > maxHeight) {
        reject(new Error(`Image dimensions must be ${maxWidth}x${maxHeight} or smaller`));
      } else {
        resolve(dimensions);
      }
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Get file extension
 */
const getFileExtension = (filename) => {
  return path.extname(filename).toLowerCase().replace('.', '');
};

/**
 * Check if file exists
 */
const fileExists = (filePath) => {
  try {
    return fs.existsSync(filePath);
  } catch (error) {
    return false;
  }
};

/**
 * Create upload response helper
 */
const createUploadResponse = (file) => {
  if (!file) return null;

  return {
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    sizeFormatted: getFileSize(file.size),
    path: file.path,
    url: `/${file.path.replace(/\\/g, '/')}`, // Convert to URL path
  };
};

/**
 * Middleware wrapper to handle upload with error handling
 */
const handleUpload = (uploadFunction) => {
  return (req, res, next) => {
    uploadFunction(req, res, (err) => {
      if (err) {
        return handleUploadError(err, req, res, next);
      }
      next();
    });
  };
};

module.exports = {
  // Upload middleware
  uploadAvatar: handleUpload(uploadAvatar),
  uploadImage: handleUpload(uploadImage),
  uploadImages: handleUpload(uploadImages),
  uploadVideo: handleUpload(uploadVideo),
  uploadToMemory: handleUpload(uploadToMemory),

  // Error handler
  handleUploadError,

  // File management utilities
  deleteFile,
  deleteFiles,
  getFileSize,
  getFileExtension,
  fileExists,
  validateImageDimensions,

  // Response helpers
  createUploadResponse,

  // Directory management
  ensureUploadDirs,
};