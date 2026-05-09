const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

const validateFile = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const allowedMimeTypes = [
    'audio/mpeg', 'audio/wav', 'audio/aac', 'audio/flac', 'audio/ogg',
    'video/mp4', 'video/x-msvideo', 'video/x-matroska', 'video/quicktime', 'video/webm'
  ];

  if (!allowedMimeTypes.includes(req.file.mimetype)) {
    return res.status(400).json({ error: 'Unsupported file format' });
  }

  const maxSize = 100 * 1024 * 1024; // 100MB
  if (req.file.size > maxSize) {
    return res.status(400).json({ error: 'File too large (max 100MB)' });
  }

  next();
};

module.exports = {
  apiLimiter,
  validateFile,
};
