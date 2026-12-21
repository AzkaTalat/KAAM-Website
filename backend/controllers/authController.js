
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      activeMode: user.activeMode
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// User response
const getUserData = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  modes: user.modes,
  activeMode: user.activeMode,
  phone: user.phone,
  location: user.location,
  bio: user.bio,
  skills: user.skills,
  experience: user.experience,
  status: user.status,
  isAdmin: user.isAdmin,
  createdAt: user.createdAt
});

// Signup Controller
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      modes: ['client', 'worker'],
      activeMode: 'client',
      isAdmin: false
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: getUserData(user)
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Signup failed',
      error: error.message
    });
  }
};

// Login Controller
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    if (!user.modes || user.modes.length === 0) {
      user.modes = ['client', 'worker'];
      user.activeMode = 'client';
      await user.save();
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: getUserData(user)
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Login failed',
      error: error.message
    });
  }
};

// Google Login / Signup Controller
const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        message: 'Google credential is required'
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({
        message: 'Google authentication is not configured'
      });
    }

    // Verify Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (
      !payload ||
      !payload.email ||
      payload.email_verified !== true ||
      !payload.sub
    ) {
      return res.status(401).json({
        message: 'Google account verification failed'
      });
    }

    const normalizedEmail = payload.email.toLowerCase();

    // Find existing account
    let user = await User.findOne({
      email: normalizedEmail
    });

    if (user) {

      // Prevent linking a different Google account
      if (user.googleId && user.googleId !== payload.sub) {
        return res.status(409).json({
          message: 'This email is already linked to another Google account'
        });
      }

      // Link Google to existing verified email account
      if (!user.googleId) {
        user.googleId = payload.sub;
      }

      if (!user.modes || user.modes.length === 0) {
        user.modes = ['client', 'worker'];
        user.activeMode = 'client';
      }

      await user.save();

    } else {

      // Create new Google account
      user = await User.create({
        name: payload.name || 'KAAM User',
        email: normalizedEmail,
        googleId: payload.sub,
        modes: ['client', 'worker'],
        activeMode: 'client',
        isAdmin: false
      });

    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Google login successful',
      token,
      user: getUserData(user)
    });

  } catch (error) {
    console.error('Google Login Error:', error.message);

    return res.status(401).json({
      message: 'Google authentication failed. Please try again.'
    });
  }
};

// Get Logged-in User Profile
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json({
      user: getUserData(user)
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to fetch profile',
      error: error.message
    });
  }
};

// Update User Profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, location, bio, skills, experience } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        message: 'Full name is required'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    user.name = name.trim();
    user.phone = phone?.trim() || '';
    user.location = location?.trim() || '';
    user.bio = bio?.trim() || '';
    user.experience = experience?.trim() || '';

    if (Array.isArray(skills)) {
      user.skills = skills
        .map((skill) => String(skill).trim())
        .filter(Boolean);
    } else if (typeof skills === 'string') {
      user.skills = skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean);
    }

    await user.save();

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: getUserData(user)
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Profile update failed',
      error: error.message
    });
  }
};

module.exports = {
  signup,
  login,
  googleLogin,
  getMe,
  updateProfile
};
