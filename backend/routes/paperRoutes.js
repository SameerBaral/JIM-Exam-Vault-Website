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
} = require('../controllers/paperController');
const { protect, admin } = require('../middlewares/authMiddleware');
const { upload } = require('../config/cloudinary');

router.route('/')
  .post(protect, admin, upload.single('file'), uploadPaper)
  .get(protect, getPapers);

router.get('/info/:id', getPaperInfo);
router.get('/download/:id', downloadPaper);
router.get('/view/:id', viewPaper);

router.route('/:id')
  .put(protect, admin, updatePaper)
  .delete(protect, admin, deletePaper);

module.exports = router;
