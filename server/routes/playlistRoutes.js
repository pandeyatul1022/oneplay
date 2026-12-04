import express from 'express';
import {
  getPlaylists,
  createPlaylist,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  deletePlaylist,
} from '../controllers/playlistController.js';
import { verifyToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, getPlaylists);
router.post('/', verifyToken, createPlaylist);
router.post('/:id/videos', optionalAuth, addVideoToPlaylist);
router.delete('/:id/videos/:videoId', optionalAuth, removeVideoFromPlaylist);
router.delete('/:id', optionalAuth, deletePlaylist);

export default router;

