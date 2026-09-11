const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'fallback_secret_key_12345';
  return jwt.sign({ id }, secret, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, username, password } = req.body;

  try {
    if (!name || !email || !username || !password) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim();

    // Check if email is already taken
    const emailExists = await User.findOne({ email: cleanEmail });
    if (emailExists) {
      return res.status(400).json({ message: 'Email address is already registered' });
    }

    // Check if username is already taken (case-insensitive)
    const usernameExists = await User.findOne({
      username: { $regex: new RegExp(`^${cleanUsername}$`, 'i') },
    });
    if (usernameExists) {
      return res.status(400).json({ message: 'Username is already taken' });
    }

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      username: cleanUsername,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        savedPapers: user.savedPapers || [],
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      return res.status(400).json({ message: 'Please enter username and password' });
    }

    const input = username.trim();

    // Check for user email or username (case-insensitive)
    const user = await User.findOne({
      $or: [
        { username: input },
        { email: input.toLowerCase() },
        { username: { $regex: new RegExp(`^${input}$`, 'i') } },
      ],
    });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        savedPapers: user.savedPapers || [],
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid username or password' });
    }
  } catch (error) {
    console.error('Login controller error:', error);
    res.status(500).json({ message: error.message || 'Server error during login' });
  }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.status(200).json(user);
};

// @desc    Toggle paper bookmark for user
// @route   POST /api/auth/bookmark/:paperId
// @access  Private
const toggleBookmark = async (req, res) => {
  try {
    const { paperId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const paperIdStr = paperId.toString();
    const isSaved = (user.savedPapers || []).some(
      (id) => (id._id || id).toString() === paperIdStr
    );

    let updatedUser;
    if (isSaved) {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { $pull: { savedPapers: paperId } },
        { new: true }
      );
    } else {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { $addToSet: { savedPapers: paperId } },
        { new: true }
      );
    }

    const savedIds = (updatedUser.savedPapers || []).map((id) =>
      (id._id || id).toString()
    );
    res.json({ savedPapers: savedIds });
  } catch (error) {
    console.error('toggleBookmark error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's bookmarked papers
// @route   GET /api/auth/bookmarks
// @access  Private
const getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedPapers',
      populate: {
        path: 'category',
        select: 'name parentCategory',
        populate: { path: 'parentCategory', select: 'name' },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const validSavedPapers = (user.savedPapers || []).filter(
      (p) => p !== null && p && p._id
    );
    res.json(validSavedPapers);
  } catch (error) {
    console.error('getBookmarks error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  toggleBookmark,
  getBookmarks,
};
