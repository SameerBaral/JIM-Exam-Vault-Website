const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  toggleBookmark,
  getBookmarks,
  googleAuth,
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleAuth);
router.get('/me', protect, getMe);
router.post('/bookmark/:paperId', protect, toggleBookmark);
router.get('/bookmarks', protect, getBookmarks);

module.exports = router;
