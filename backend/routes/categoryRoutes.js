const express = require('express');
const router = express.Router();
const {
  createCategory,
  getCategories,
  getCategoryAncestors,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/')
  .post(protect, admin, createCategory)
  .get(protect, getCategories);

router.get('/:id/ancestors', protect, getCategoryAncestors);

router.route('/:id')
  .put(protect, admin, updateCategory)
  .delete(protect, admin, deleteCategory);

module.exports = router;
