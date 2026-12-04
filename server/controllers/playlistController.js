import Playlist from '../models/Playlist.js';

export async function getPlaylists(req, res) {
  try {
    const userId = req.user?._id?.toString() || req.query.userId;
    if (!userId) {
      return res.status(400).json({ error: 'User identifier required' });
    }
    const playlists = await Playlist.find({ userId }).sort({ createdAt: -1 });
    return res.json({ playlists });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch playlists' });
  }
}

export async function createPlaylist(req, res) {
  try {
    const { name, description, privacy } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Playlist name is required' });
    }

    const playlist = await Playlist.create({
      name: name.trim(),
      description: description?.trim() || '',
      privacy: privacy === 'private' ? 'private' : 'public',
      userId: req.user._id.toString(),
      videos: [],
    });

    return res.status(201).json(playlist);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create playlist' });
  }
}

export async function addVideoToPlaylist(req, res) {
  try {
    const { id } = req.params;
    const { video } = req.body;

    if (!video || !video.id) {
      return res.status(400).json({ error: 'Video data required' });
    }

    const playlist = await Playlist.findById(id);
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });

    // Prevent duplicates
    const exists = playlist.videos.some((v) => v.id === video.id);
    if (!exists) {
      playlist.videos.push(video);
      await playlist.save();
    }

    return res.json(playlist);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to add video to playlist' });
  }
}

export async function removeVideoFromPlaylist(req, res) {
  try {
    const { id, videoId } = req.params;
    const playlist = await Playlist.findById(id);
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' });

    playlist.videos = playlist.videos.filter((v) => v.id !== videoId);
    await playlist.save();
    return res.json(playlist);
  } catch {
    return res.status(500).json({ error: 'Failed to remove video from playlist' });
  }
}

export async function deletePlaylist(req, res) {
  try {
    const { id } = req.params;
    await Playlist.findByIdAndDelete(id);
    return res.json({ success: true, message: 'Playlist deleted' });
  } catch {
    return res.status(500).json({ error: 'Failed to delete playlist' });
  }
}

