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
  exportActivityLogs,
  trackView,
  trackDownload,
} = require('../controllers/paperController');
const { protect, optionalProtect, admin } = require('../middlewares/authMiddleware');
const { upload } = require('../config/cloudinary');

router.route('/')
  .post(protect, admin, upload.single('file'), uploadPaper)
  .get(protect, getPapers);

router.get('/info/:id', getPaperInfo);
router.get('/download/:id', optionalProtect, downloadPaper);
router.get('/view/:id', optionalProtect, viewPaper);
router.post('/track-view/:id', optionalProtect, trackView);
router.post('/track-download/:id', optionalProtect, trackDownload);
router.get('/analytics', protect, admin, getPaperAnalytics);
router.get('/analytics/export-logs', protect, admin, exportActivityLogs);

router.route('/:id')
  .put(protect, admin, updatePaper)
  .delete(protect, admin, deletePaper);

module.exports = router;
