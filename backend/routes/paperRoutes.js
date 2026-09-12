const express = require('express');
const router = express.Router();
const {
  uploadPaper,
  getPapers,
  getPaperInfo,
  downloadPaper,
  viewPaper,
  updatePaper,
  deletePaper,
  getPaperAnalytics,
  trackView,
} = require('../controllers/paperController');
const { protect, optionalProtect, admin } = require('../middlewares/authMiddleware');
const { upload } = require('../config/cloudinary');

router.route('/')
  .post(protect, admin, upload.single('file'), uploadPaper)
  .get(protect, getPapers);

router.get('/info/:id', getPaperInfo);
router.get('/download/:id', optionalProtect, downloadPaper);
router.get('/view/:id', optionalProtect, viewPaper);
router.post('/track-view/:id', protect, trackView);
router.get('/analytics', protect, admin, getPaperAnalytics);

router.route('/:id')
  .put(protect, admin, updatePaper)
  .delete(protect, admin, deletePaper);

module.exports = router;
