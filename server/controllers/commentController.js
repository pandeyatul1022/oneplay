import Comment from '../models/Comment.js';

export async function getComments(req, res) {
  try {
    const { videoId } = req.params;
    const comments = await Comment.find({ videoId }).sort({ createdAt: -1 });
    return res.json({ comments });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch comments' });
  }
}

export async function addComment(req, res) {
  try {
    const { videoId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Comment text cannot be empty' });
    }

    const comment = await Comment.create({
      videoId,
      text: text.trim(),
      author: {
        id: req.user?._id?.toString() || 'anon',
        name: req.user?.name || 'Anonymous User',
        avatar: req.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      },
    });

    return res.status(201).json(comment);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to post comment' });
  }
}

export async function toggleCommentLike(req, res) {
  try {
    const { id } = req.params;
    const comment = await Comment.findById(id);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    comment.likes += 1;
    await comment.save();
    return res.json({ likes: comment.likes });
  } catch {
    return res.status(500).json({ error: 'Failed to like comment' });
  }
}

