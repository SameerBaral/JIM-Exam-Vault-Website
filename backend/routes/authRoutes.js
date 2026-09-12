const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  toggleBookmark,
  getBookmarks,
  googleAuth,
  getAllUsersActivity,
  logLogout,
} = require('../controllers/authController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleAuth);
router.post('/logout', protect, logLogout);
router.get('/me', protect, getMe);
router.post('/bookmark/:paperId', protect, toggleBookmark);
router.get('/bookmarks', protect, getBookmarks);
router.get('/users-activity', protect, admin, getAllUsersActivity);

module.exports = router;
