import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    videoId: {
      type: String,
      required: true,
      index: true,
    },
    author: {
      id: { type: String, default: '' },
      name: { type: String, required: true },
      avatar: { type: String, default: '' },
    },
    text: {
      type: String,
      required: [true, 'Comment text cannot be empty'],
      trim: true,
      maxlength: 1000,
    },
    likes: {
      type: Number,
      default: 0,
    },
    likedBy: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

commentSchema.virtual('id').get(function () {
  return this._id.toHexString();
});
commentSchema.set('toJSON', { virtuals: true });
commentSchema.set('toObject', { virtuals: true });

export const Comment = mongoose.model('Comment', commentSchema);
export default Comment;

