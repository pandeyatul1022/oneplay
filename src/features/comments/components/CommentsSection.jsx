import { useEffect, useState } from 'react';
import {
  ThumbsUp,
  MessageSquare,
  Send,
  Heart,
  CornerDownRight,
  Pin,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Flag
} from 'lucide-react';
import { formatTimeAgo } from '../../../utils/formatTime.js';
import { mockComments } from '../../../services/mockData.js';
import { api } from '../../../services/api.js';
import { useApp } from '../../../store/AppContext.jsx';
import ReportModal from '../../../components/common/ReportModal/ReportModal.jsx';
import './CommentsSection.css';

function loadObjectFromStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function CommentsSection({ videoId, channelName = 'TechCraft Studio', channelAvatar = '' }) {
  const { currentUser, showToast } = useApp();
  const storageKey = `oneplay_comments_${videoId}`;

  const [comments, setComments] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (Array.isArray(saved)) return saved;
    } catch (error) {
      console.warn('Unable to load saved comments:', error);
    }
    return mockComments.filter((comment) => comment.videoId === videoId);
  });

  const [newCommentText, setNewCommentText] = useState('');
  const [likedComments, setLikedComments] = useState(() => {
    return loadObjectFromStorage(`${storageKey}_likes`);
  });
  const [heartedComments, setHeartedComments] = useState(() => {
    return loadObjectFromStorage(`${storageKey}_hearts`);
  });
  const [pinnedCommentId, setPinnedCommentId] = useState(() => {
    return localStorage.getItem(`${storageKey}_pinned`) || null;
  });
  const [sortBy, setSortBy] = useState('top'); // 'top' or 'newest'
  const [replyingToId, setReplyingToId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replies, setReplies] = useState(() => {
    return loadObjectFromStorage(`${storageKey}_replies`);
  });
  const [expandedReplies, setExpandedReplies] = useState({});
  const [likedReplies, setLikedReplies] = useState(() => {
    return loadObjectFromStorage(`${storageKey}_reply_likes`);
  });
  const [reportingCommentId, setReportingCommentId] = useState(null);

  useEffect(() => {
    setComments(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
        if (Array.isArray(saved)) return saved;
      } catch (error) {
        console.warn('Unable to load saved comments:', error);
      }
      return mockComments.filter((comment) => comment.videoId === videoId);
    });

    try {
      setLikedComments(loadObjectFromStorage(`${storageKey}_likes`));
      setHeartedComments(loadObjectFromStorage(`${storageKey}_hearts`));
      setReplies(loadObjectFromStorage(`${storageKey}_replies`));
      setLikedReplies(loadObjectFromStorage(`${storageKey}_reply_likes`));
      setPinnedCommentId(localStorage.getItem(`${storageKey}_pinned`) || null);
    } catch (error) {
      console.warn('Unable to restore comment interactions:', error);
    }
    setNewCommentText('');
    setReplyText('');
    setReplyingToId(null);
  }, [videoId, storageKey]);

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const newComment = {
      id: `cm_${Date.now()}`,
      videoId: videoId,
      author: currentUser?.name || 'You',
      avatar:
        currentUser?.avatar ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      text: newCommentText.trim(),
      likes: 0,
      createdAt: new Date().toISOString(),
    };

    setComments((previous) => {
      const updated = [newComment, ...previous];
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch (error) {
        console.warn('Unable to persist comment:', error);
      }
      return updated;
    });
    setNewCommentText('');
    showToast('Comment posted!', 'success');

    // Background sync to Express + MongoDB backend (falls back silently if offline)
    api.post(`/comments/${videoId}`, {
      text: newComment.text,
      author: newComment.author,
      avatar: newComment.avatar,
    }).catch(() => {});
  };

  const handleAddReply = (commentId) => {
    if (!replyText.trim()) return;
    const newReply = {
      id: `rep_${Date.now()}`,
      author: currentUser?.name || 'You',
      avatar:
        currentUser?.avatar ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      text: replyText.trim(),
      createdAt: new Date().toISOString(),
      likes: 0,
    };

    setReplies((prev) => {
      const updated = {
        ...prev,
        [commentId]: [...(prev[commentId] || []), newReply],
      };
      localStorage.setItem(`${storageKey}_replies`, JSON.stringify(updated));
      return updated;
    });

    // Auto expand thread when replying
    setExpandedReplies((prev) => ({ ...prev, [commentId]: true }));
    setReplyText('');
    setReplyingToId(null);
    showToast('Reply added!', 'success');
  };

  const toggleLike = (commentId) => {
    setLikedComments((prev) => {
      const updated = { ...prev, [commentId]: !prev[commentId] };
      localStorage.setItem(`${storageKey}_likes`, JSON.stringify(updated));
      return updated;
    });
  };

  const toggleReplyLike = (replyId) => {
    setLikedReplies((prev) => {
      const updated = { ...prev, [replyId]: !prev[replyId] };
      localStorage.setItem(`${storageKey}_reply_likes`, JSON.stringify(updated));
      return updated;
    });
  };

  const toggleHeart = (commentId) => {
    setHeartedComments((prev) => {
      const isHearted = !prev[commentId];
      const updated = { ...prev, [commentId]: isHearted };
      localStorage.setItem(`${storageKey}_hearts`, JSON.stringify(updated));
      showToast(isHearted ? `❤️ Hearted by ${channelName}` : 'Heart removed', 'info');
      return updated;
    });
  };

  const togglePin = (commentId) => {
    if (pinnedCommentId === commentId) {
      setPinnedCommentId(null);
      localStorage.removeItem(`${storageKey}_pinned`);
      showToast('Comment unpinned', 'info');
    } else {
      setPinnedCommentId(commentId);
      localStorage.setItem(`${storageKey}_pinned`, commentId);
      showToast(`📌 Pinned by ${channelName}`, 'success');
    }
  };

  const toggleReplies = (commentId) => {
    setExpandedReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  // Sort logic (pinned comment ALWAYS sits at index 0)
  const unpinned = comments.filter((c) => c.id !== pinnedCommentId);
  const pinned = comments.find((c) => c.id === pinnedCommentId);

  unpinned.sort((a, b) => {
    if (sortBy === 'top') {
      const aLikes = a.likes + (likedComments[a.id] ? 1 : 0);
      const bLikes = b.likes + (likedComments[b.id] ? 1 : 0);
      return bLikes - aLikes;
    } else {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const sortedComments = pinned ? [pinned, ...unpinned] : unpinned;

  const totalCommentCount =
    comments.length + comments.reduce((total, comment) => total + (replies[comment.id]?.length || 0), 0);

  return (
    <div className="comments-section">
      <div className="comments-header">
        <div className="comments-header__left">
          <MessageSquare size={20} className="comments-icon" />
          <h3 className="comments-count">{totalCommentCount} Comments</h3>
        </div>

        {/* Sort Filter Buttons */}
        <div className="comments-sort-group">
          <button
            type="button"
            className={`comments-sort-btn ${sortBy === 'top' ? 'comments-sort-btn--active' : ''}`}
            onClick={() => setSortBy('top')}
          >
            Top comments
          </button>
          <button
            type="button"
            className={`comments-sort-btn ${sortBy === 'newest' ? 'comments-sort-btn--active' : ''}`}
            onClick={() => setSortBy('newest')}
          >
            Newest first
          </button>
        </div>
      </div>

      {/* Input box */}
      <form className="comment-form" onSubmit={handleAddComment}>
        <img
          src={
            currentUser?.avatar ||
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'
          }
          alt="Your avatar"
          className="comment-form__avatar"
        />
        <div className="comment-form__input-wrapper">
          <input
            type="text"
            className="comment-form__input"
            placeholder="Add a comment on OnePlay..."
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
          />
          {newCommentText.trim() && (
            <button type="submit" className="comment-form__submit-btn" aria-label="Post comment">
              <Send size={16} />
            </button>
          )}
        </div>
      </form>

      {/* Comment List */}
      <div className="comments-list">
        {sortedComments.map((cm) => {
          const isLiked = !!likedComments[cm.id];
          const displayLikes = cm.likes + (isLiked ? 1 : 0);
          const isHearted = !!heartedComments[cm.id];
          const isPinned = pinnedCommentId === cm.id;
          const commentReplies = replies[cm.id] || [];
          const areRepliesOpen = !!expandedReplies[cm.id];

          return (
            <div key={cm.id} className={`comment-item ${isPinned ? 'comment-item--pinned' : ''}`}>
              <img src={cm.avatar} alt={cm.author} className="comment-item__avatar" />
              <div className="comment-item__content">
                {/* Pinned by Creator Top Badge */}
                {isPinned && (
                  <div className="comment-pinned-badge">
                    <Pin size={12} className="comment-pinned-icon" />
                    <span>Pinned by {channelName}</span>
                  </div>
                )}

                <div className="comment-item__header">
                  <span className="comment-item__author">{cm.author}</span>
                  {cm.author === channelName && (
                    <span className="comment-item__creator-tag">Creator</span>
                  )}
                  <span className="comment-item__time">{formatTimeAgo(cm.createdAt)}</span>
                </div>
                <p className="comment-item__text">{cm.text}</p>

                <div className="comment-item__actions">
                  {/* Like Button */}
                  <button
                    className={`comment-item__like-btn ${
                      isLiked ? 'comment-item__like-btn--active' : ''
                    }`}
                    onClick={() => toggleLike(cm.id)}
                    aria-label="Like comment"
                  >
                    <ThumbsUp size={14} fill={isLiked ? 'currentColor' : 'none'} />
                    <span>{displayLikes > 0 ? displayLikes : ''}</span>
                  </button>

                  {/* Reply Button */}
                  <button
                    className="comment-item__reply-btn"
                    onClick={() =>
                      setReplyingToId(replyingToId === cm.id ? null : cm.id)
                    }
                  >
                    Reply
                  </button>

                  {/* Pin / Unpin Button */}
                  <button
                    type="button"
                    className={`comment-item__pin-btn ${isPinned ? 'comment-item__pin-btn--active' : ''}`}
                    onClick={() => togglePin(cm.id)}
                    title={isPinned ? 'Unpin comment' : 'Pin comment to top'}
                  >
                    <Pin size={13} fill={isPinned ? 'currentColor' : 'none'} />
                    <span>{isPinned ? 'Pinned' : 'Pin'}</span>
                  </button>

                  {/* Creator Heart Badge Button */}
                  <button
                    type="button"
                    className={`comment-creator-heart ${isHearted ? 'comment-creator-heart--active' : ''}`}
                    onClick={() => toggleHeart(cm.id)}
                    title={isHearted ? `Hearted by ${channelName}` : `Give heart as ${channelName}`}
                    aria-label={isHearted ? 'Remove creator heart' : 'Heart this comment'}
                  >
                    <img
                      src={
                        channelAvatar ||
                        currentUser?.avatar ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
                      }
                      alt={channelName}
                      className="comment-creator-avatar"
                    />
                    <Heart
                      size={12}
                      fill={isHearted ? '#ff334b' : 'none'}
                      color={isHearted ? '#ff334b' : 'var(--color-text-muted)'}
                    />
                  </button>

                  {/* Report Comment Button */}
                  <button
                    type="button"
                    className="comment-item__report-btn"
                    onClick={() => setReportingCommentId(cm.id)}
                    title="Report this comment"
                    aria-label="Report comment"
                  >
                    <Flag size={13} />
                  </button>
                </div>

                {/* Inline Reply Form */}
                {replyingToId === cm.id && (
                  <div className="comment-reply-form animate-fadeIn">
                    <img
                      src={
                        currentUser?.avatar ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'
                      }
                      alt="Your avatar"
                      className="comment-reply-form__avatar"
                    />
                    <input
                      type="text"
                      className="comment-reply-input"
                      placeholder={`Reply to ${cm.author}...`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      autoFocus
                    />
                    <button
                      type="button"
                      className="comment-reply-submit"
                      onClick={() => handleAddReply(cm.id)}
                    >
                      Reply
                    </button>
                    <button
                      type="button"
                      className="comment-reply-cancel"
                      onClick={() => setReplyingToId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Collapsible View Replies Toggle */}
                {commentReplies.length > 0 && (
                  <button
                    type="button"
                    className="comment-replies-toggle-btn"
                    onClick={() => toggleReplies(cm.id)}
                  >
                    {areRepliesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    <span>
                      {commentReplies.length} {commentReplies.length === 1 ? 'reply' : 'replies'}
                    </span>
                  </button>
                )}

                {/* Nested Threaded Replies */}
                {commentReplies.length > 0 && areRepliesOpen && (
                  <div className="comment-replies-list animate-fadeIn">
                    {commentReplies.map((rep) => {
                      const isRepLiked = !!likedReplies[rep.id];
                      return (
                        <div key={rep.id} className="comment-reply-item">
                          <img
                            src={rep.avatar}
                            alt={rep.author}
                            className="comment-reply-item__avatar"
                          />
                          <div className="comment-reply-item__content">
                            <div className="comment-reply-item__header">
                              <span className="comment-reply-item__author">{rep.author}</span>
                              {rep.author === channelName && (
                                <span className="comment-item__creator-tag">Creator</span>
                              )}
                              <span className="comment-item__time">
                                {formatTimeAgo(rep.createdAt)}
                              </span>
                            </div>
                            <p className="comment-reply-item__text">{rep.text}</p>
                            <div className="comment-reply-item__actions">
                              <button
                                type="button"
                                className={`comment-item__like-btn ${isRepLiked ? 'comment-item__like-btn--active' : ''}`}
                                onClick={() => toggleReplyLike(rep.id)}
                              >
                                <ThumbsUp size={12} fill={isRepLiked ? 'currentColor' : 'none'} />
                                <span>{isRepLiked ? 1 : ''}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Report Comment Modal */}
      <ReportModal
        isOpen={!!reportingCommentId}
        onClose={() => setReportingCommentId(null)}
        targetType="comment"
        targetTitle={
          comments.find((c) => c.id === reportingCommentId)?.text || ''
        }
        targetId={reportingCommentId}
      />
    </div>
  );
}

export default CommentsSection;
