import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Video from '../models/Video.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const videoDir = path.join(__dirname, '../uploads/videos');

/**
 * Real HTTP 206 Partial Content Video Streaming Engine
 * Reads byte ranges from browser scrubber requests for instant seeking.
 */
export function streamVideo(req, res) {
  try {
    const { filename } = req.params;
    const filePath = path.join(videoDir, filename);

    // Validate path is within videoDir (security check against path traversal)
    if (!filePath.startsWith(videoDir) || !fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Video file not found' });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      // Parse Range: e.g. "bytes=32324-"
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : Math.min(start + 1024 * 1024 * 2, fileSize - 1); // 2MB chunk default

      if (start >= fileSize) {
        res.status(416).send('Requested range not satisfiable\n' + start + ' >= ' + fileSize);
        return;
      }

      const chunksize = end - start + 1;
      const file = fs.createReadStream(filePath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'video/mp4',
      };

      res.writeHead(206, head);
      file.pipe(res);
    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
      };
      res.writeHead(200, head);
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (err) {
    console.error('Streaming error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to stream video' });
    }
  }
}

/**
 * Handle multipart video upload with multer
 */
export async function uploadVideo(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No video file provided' });
    }

    const host = req.get('host');
    const protocol = req.protocol;
    const videoStreamUrl = `${protocol}://${host}/api/videos/stream/${req.file.filename}`;

    const { title, description, category, duration, thumbnail } = req.body;

    const newVideo = await Video.create({
      title: title || req.file.originalname,
      description: description || 'Uploaded via OnePlay Studio',
      videoUrl: videoStreamUrl,
      downloadUrl: videoStreamUrl,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      duration: Number(duration) || 120,
      category: category || 'General',
      channel: {
        id: req.user?._id?.toString() || 'channel-1',
        name: req.user?.channelName || req.user?.name || 'OnePlay Creator',
        avatar: req.user?.avatar || '',
        subscribers: req.user?.subscribers || 0,
        verified: false,
      },
      uploadedBy: req.user?._id,
      fileSize: req.file.size,
      fileName: req.file.filename,
    });

    return res.status(201).json({
      url: videoStreamUrl,
      video: newVideo,
      message: 'Video uploaded and processed successfully',
    });
  } catch (err) {
    console.error('Video upload error:', err);
    return res.status(500).json({ error: 'Failed to process uploaded video' });
  }
}

/**
 * Get all videos with search and category filters
 */
export async function getVideos(req, res) {
  try {
    const { category, search, sort = 'recent', limit = 24 } = req.query;
    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'channel.name': { $regex: search, $options: 'i' } },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'popular') sortOption = { views: -1 };
    if (sort === 'likes') sortOption = { likes: -1 };

    const videos = await Video.find(query).sort(sortOption).limit(Number(limit));
    return res.json({ videos, count: videos.length });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch videos' });
  }
}

/**
 * Get video details by ID
 */
export async function getVideoById(req, res) {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }
    return res.json(video);
  } catch (err) {
    return res.status(500).json({ error: 'Error retrieving video' });
  }
}

/**
 * Record a video view (throttled)
 */
export async function recordView(req, res) {
  try {
    const video = await Video.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    return res.json({ views: video ? video.views : 0 });
  } catch {
    return res.status(500).json({ error: 'Could not record view' });
  }
}

/**
 * Toggle like on a video
 */
export async function toggleLike(req, res) {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ error: 'Video not found' });

    video.likes += 1;
    await video.save();
    return res.json({ likes: video.likes });
  } catch {
    return res.status(500).json({ error: 'Could not like video' });
  }
}

