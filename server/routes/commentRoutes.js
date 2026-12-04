import express from 'express';
import { getComments, addComment, toggleCommentLike } from '../controllers/commentController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/:videoId', getComments);
router.post('/:videoId', optionalAuth, addComment);
router.post('/like/:id', optionalAuth, toggleCommentLike);

export default router;

