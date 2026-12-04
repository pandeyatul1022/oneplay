import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function generateToken(userId) {
  const secret = process.env.JWT_SECRET || 'oneplay_super_secret_jwt_key_2026_xyz987';
  return jwt.sign({ id: userId }, secret, { expiresIn: '7d' });
}

export async function signup(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      handle: `@${email.split('@')[0]}`,
      channelName: name.trim(),
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      user: user.toSafeObject(),
      token,
      message: 'Account created successfully',
    });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'Server error creating account' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    return res.json({
      user: user.toSafeObject(),
      token,
      message: 'Logged in successfully',
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error during sign in' });
  }
}

export async function googleAuth(req, res) {
  try {
    const { accessToken, credential } = req.body;

    if (!accessToken && !credential) {
      return res.status(400).json({ error: 'Google credential or access token required' });
    }

    // Fetch user info from Google API
    let googleUser = null;
    if (accessToken) {
      const gRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (gRes.ok) {
        googleUser = await gRes.json();
      }
    }

    if (!googleUser || !googleUser.email) {
      return res.status(400).json({ error: 'Could not verify Google account info' });
    }

    let user = await User.findOne({ email: googleUser.email.toLowerCase() });

    if (!user) {
      // Create new account with Google profile
      user = await User.create({
        name: googleUser.name || googleUser.email.split('@')[0],
        email: googleUser.email.toLowerCase(),
        password: `google_${Date.now()}_${Math.random().toString(36)}`, // random unusable pwd
        avatar: googleUser.picture || '',
        handle: `@${googleUser.email.split('@')[0]}`,
        channelName: googleUser.name || googleUser.email.split('@')[0],
      });
    }

    const token = generateToken(user._id);

    return res.json({
      user: user.toSafeObject(),
      token,
      message: 'Google sign-in successful',
    });
  } catch (err) {
    console.error('Google Auth error:', err);
    return res.status(500).json({ error: 'Google authentication failed' });
  }
}

export async function getMe(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    return res.json({ user: req.user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve profile' });
  }
}

export async function logout(req, res) {
  return res.json({ success: true, message: 'Logged out successfully' });
}

