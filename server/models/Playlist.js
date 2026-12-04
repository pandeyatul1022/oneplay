import mongoose from 'mongoose';

const playlistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Playlist name is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    privacy: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    videos: [
      {
        id: String,
        title: String,
        thumbnail: String,
        duration: Number,
        views: Number,
        channel: {
          name: String,
          avatar: String,
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

playlistSchema.virtual('id').get(function () {
  return this._id.toHexString();
});
playlistSchema.set('toJSON', { virtuals: true });
playlistSchema.set('toObject', { virtuals: true });

export const Playlist = mongoose.model('Playlist', playlistSchema);
export default Playlist;

