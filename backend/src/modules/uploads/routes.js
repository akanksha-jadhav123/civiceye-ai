const express = require('express');
const multer = require('multer');
const { requireAuth } = require('../../middleware/auth');
const { cloudinary, isConfigured } = require('../../config/cloudinary');
const asyncHandler = require('../../utils/asyncHandler');

const router = express.Router();

// memory storage — we stream to Cloudinary, no disk write
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    if (!ok) return cb(new Error('Only JPG, PNG, or WEBP images are allowed'));
    cb(null, true);
  },
});

// POST /api/v1/uploads/image — multipart/form-data with field "image"
router.post('/image', requireAuth, upload.single('image'), asyncHandler(async (req, res) => {
  if (!isConfigured()) {
    return res.status(503).json({ success: false, error: 'Image upload not configured (missing Cloudinary env)' });
  }
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No image provided' });
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'civiceye/complaints', resource_type: 'image' },
      (err, out) => (err ? reject(err) : resolve(out))
    );
    stream.end(req.file.buffer);
  });

  res.status(201).json({
    success: true,
    data: { url: result.secure_url, public_id: result.public_id },
  });
}));

module.exports = router;