const User = require('../models/User');
const Paper = require('../models/Paper');
const PaperActivity = require('../models/PaperActivity');
const jwt = require('jsonwebtoken');
const axios = require('axios');

// Generate JWT
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'fallback_secret_key_12345';
  return jwt.sign({ id }, secret, {
    expiresIn: '30d',
  });
};

// Helper to format Indian Standard Time (IST) string
const getISTString = () => {
  return (
    new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }) + ' (IST)'
  );
};

// Helper to record auth activities (login, bookmark add/remove) in PaperActivity collection
const recordAuthActivity = async (req, paperId, action, targetUser) => {
  try {
    const timestampIST = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    const userObj = targetUser || req.user;
    const userName = userObj ? (userObj.name || userObj.username) : 'Guest Student';
    const userEmail = userObj ? userObj.email : '';
    const ipAddress = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '';

    await PaperActivity.create({
      paper: paperId || null,
      user: userObj?._id || null,
      userName,
      userEmail,
      action,
      ipAddress,
      timestampIST,
    });
  } catch (err) {
    console.error('Error logging auth activity:', err.message);
  }
};

// Helper to sanitize user's savedPapers array (removes deleted/orphaned paper ObjectIds from DB)
const sanitizeSavedPapers = async (user) => {
  if (!user || !user.savedPapers || !Array.isArray(user.savedPapers) || user.savedPapers.length === 0) {
    return [];
  }
  const paperIds = user.savedPapers.map((id) => (id._id || id).toString());
  const existingPapers = await Paper.find({ _id: { $in: paperIds } }).select('_id');
  const validIds = existingPapers.map((p) => p._id.toString());

  if (validIds.length !== paperIds.length) {
    user.savedPapers = validIds;
    await User.findByIdAndUpdate(user._id, { savedPapers: validIds });
  }
  return validIds;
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
    const nowIST = getISTString();
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      username: cleanUsername,
      password,
      createdAtIST: nowIST,
      lastLoginIST: nowIST,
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
      user.lastLoginAt = new Date();
      user.lastLoginIST = getISTString();
      await user.save();
      recordAuthActivity(req, null, 'login', user);
      const validSavedPapers = await sanitizeSavedPapers(user);
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        savedPapers: validSavedPapers,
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
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const validSavedPapers = await sanitizeSavedPapers(user);
    const userObj = user.toObject();
    userObj.savedPapers = validSavedPapers;
    res.status(200).json(userObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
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
    await sanitizeSavedPapers(user);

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
      recordAuthActivity(req, paperId, 'bookmark_remove', user);
    } else {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { $addToSet: { savedPapers: paperId } },
        { new: true }
      );
      recordAuthActivity(req, paperId, 'bookmark_add', user);
    }

    const validSavedPapers = await sanitizeSavedPapers(updatedUser);
    res.json({ savedPapers: validSavedPapers });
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

    // Clean up DB if any null paper was filtered out
    const validIds = validSavedPapers.map((p) => p._id.toString());
    if (validIds.length !== (user.savedPapers || []).length) {
      await User.findByIdAndUpdate(req.user._id, { savedPapers: validIds });
    }

    res.json(validSavedPapers);
  } catch (error) {
    console.error('getBookmarks error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Google OAuth Login/Register
// @route   POST /api/auth/google
// @access  Public
const googleAuth = async (req, res) => {
  const { token } = req.body;

  try {
    if (!token) {
      return res.status(400).json({ message: 'Google token is required' });
    }

    // Verify Google ID token via Google TokenInfo API
    const googleRes = await axios.get(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${token}`
    );

    const { email, name, sub: googleId } = googleRes.data;

    if (!email) {
      return res.status(400).json({ message: 'Google authentication failed: Email missing' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if email matches any designated admin email in env
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    const isAdminEmail = adminEmails.includes(cleanEmail);

    // Check if user exists by googleId or email
    let user = await User.findOne({
      $or: [{ googleId }, { email: cleanEmail }],
    });

    const nowIST = getISTString();

    if (user) {
      user.lastLoginAt = new Date();
      user.lastLoginIST = nowIST;
      // Update googleId if user existed by email before
      if (!user.googleId) {
        user.googleId = googleId;
      }
      // Upgrade to admin if email is in ADMIN_EMAILS list
      if (isAdminEmail && user.role !== 'admin') {
        user.role = 'admin';
      }
      await user.save();
    } else {
      // Create new user from Google credentials
      const baseUsername = cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
      let uniqueUsername = baseUsername;
      let count = 1;

      while (await User.findOne({ username: uniqueUsername })) {
        uniqueUsername = `${baseUsername}${count}`;
        count++;
      }

      user = await User.create({
        name: name || baseUsername,
        email: cleanEmail,
        username: uniqueUsername,
        googleId,
        role: isAdminEmail ? 'admin' : 'user',
        savedPapers: [],
        createdAtIST: nowIST,
        lastLoginIST: nowIST,
      });
    }

    recordAuthActivity(req, null, 'login', user);
    const validSavedPapers = await sanitizeSavedPapers(user);

    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      savedPapers: validSavedPapers,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Google Auth Error:', error.response?.data || error.message);
    res.status(401).json({ message: 'Invalid or expired Google Token' });
  }
};

// @desc    Get all registered users with detailed paper activity breakdown (Admin Only)
// @route   GET /api/auth/users-activity
// @access  Private/Admin
const getAllUsersActivity = async (req, res) => {
  try {
    const PaperActivity = require('../models/PaperActivity');

    const users = await User.find()
      .select('-password')
      .populate('savedPapers', 'title subject semester')
      .sort({ createdAt: -1 });

    const usersWithStats = await Promise.all(
      users.map(async (u) => {
        const userId = u._id;
        const userEmail = u.email;

        const matchQuery = {
          $or: [
            { user: userId },
            { userEmail: userEmail },
          ],
        };

        const totalViews = await PaperActivity.countDocuments({ ...matchQuery, action: 'view' });
        const totalDownloads = await PaperActivity.countDocuments({ ...matchQuery, action: 'download' });

        const viewedPapersRaw = await PaperActivity.aggregate([
          { $match: { ...matchQuery, action: 'view' } },
          {
            $group: {
              _id: '$paper',
              count: { $sum: 1 },
              lastViewedAt: { $max: '$createdAt' },
              lastTimestampIST: { $last: '$timestampIST' },
            },
          },
          { $sort: { count: -1 } },
        ]);
        const viewedPapers = await Paper.populate(viewedPapersRaw, {
          path: '_id',
          select: 'title subject semester',
        });

        const downloadedPapersRaw = await PaperActivity.aggregate([
          { $match: { ...matchQuery, action: 'download' } },
          {
            $group: {
              _id: '$paper',
              count: { $sum: 1 },
              lastDownloadedAt: { $max: '$createdAt' },
              lastTimestampIST: { $last: '$timestampIST' },
            },
          },
          { $sort: { count: -1 } },
        ]);
        const downloadedPapers = await Paper.populate(downloadedPapersRaw, {
          path: '_id',
          select: 'title subject semester',
        });

        const recentLogs = await PaperActivity.find(matchQuery)
          .populate('paper', 'title subject semester')
          .sort({ createdAt: -1 })
          .limit(25);

        return {
          _id: u._id,
          name: u.name,
          username: u.username,
          email: u.email,
          role: u.role,
          googleId: u.googleId,
          lastLoginAt: u.lastLoginAt,
          lastLoginIST: u.lastLoginIST || (u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'N/A'),
          createdAtIST: u.createdAtIST || (u.createdAt ? new Date(u.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'N/A'),
          savedPapersCount: u.savedPapers ? u.savedPapers.length : 0,
          savedPapers: u.savedPapers || [],
          totalViews,
          totalDownloads,
          viewedPapers: viewedPapers.map((vp) => ({
            paper: vp._id,
            count: vp.count,
            lastViewedAt: vp.lastViewedAt,
            lastTimestampIST: vp.lastTimestampIST,
          })),
          downloadedPapers: downloadedPapers.map((dp) => ({
            paper: dp._id,
            count: dp.count,
            lastDownloadedAt: dp.lastDownloadedAt,
            lastTimestampIST: dp.lastTimestampIST,
          })),
          recentLogs,
        };
      })
    );

    res.json(usersWithStats);
  } catch (error) {
    console.error('Error fetching users activity:', error);
    res.status(500).json({ message: error.message || 'Error fetching users activity' });
  }
};

// @desc    Explicitly log user logout activity
// @route   POST /api/auth/logout
// @access  Private
const logLogout = async (req, res) => {
  try {
    recordAuthActivity(req, null, 'logout', req.user);
    res.json({ message: 'Logout logged successfully' });
  } catch (error) {
    console.error('Logout log error:', error);
    res.status(500).json({ message: error.message || 'Error logging logout' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  toggleBookmark,
  getBookmarks,
  googleAuth,
  getAllUsersActivity,
  logLogout,
};
