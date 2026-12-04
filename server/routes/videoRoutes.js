import express from 'express';
import {
  streamVideo,
  uploadVideo,
  getVideos,
  getVideoById,
  recordView,
  toggleLike,
} from '../controllers/videoController.js';
import { upload } from '../middleware/upload.js';
import { verifyToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Real HTTP 206 Partial Content Streaming endpoint
router.get('/stream/:filename', streamVideo);

// Get videos with search/category
router.get('/', getVideos);

// Upload video file
router.post('/upload', optionalAuth, upload.single('video'), uploadVideo);

// Single video by ID
router.get('/:id', getVideoById);

// Engagement: view and like
router.post('/:id/view', recordView);
router.post('/:id/like', optionalAuth, toggleLike);

export default router;

