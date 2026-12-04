import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    handle: {
      type: String,
      trim: true,
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    },
    channelName: {
      type: String,
      trim: true,
    },
    subscribers: {
      type: Number,
      default: 0,
    },
    subscribedChannels: {
      type: [String],
      default: [],
    },
    likedVideos: {
      type: [String],
      default: [],
    },
    savedVideos: {
      type: [String],
      default: [],
    },
    watchHistory: [
      {
        videoId: String,
        currentTime: Number,
        duration: Number,
        watchedAt: {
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

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password helper
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Safe JSON transform (omit password)
userSchema.methods.toSafeObject = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    handle: this.handle || `@${this.email.split('@')[0]}`,
    avatar: this.avatar,
    channelName: this.channelName || this.name,
    subscribers: this.subscribers,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
export default User;

