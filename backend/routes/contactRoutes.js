const express = require('express');
const router = express.Router();
const {
  createQuery,
  getQueries,
  updateQueryStatus,
  deleteQuery,
} = require('../controllers/contactController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/')
  .post(createQuery) // Public submission
  .get(protect, admin, getQueries); // Admin view

router.route('/:id')
  .put(protect, admin, updateQueryStatus)
  .delete(protect, admin, deleteQuery);

module.exports = router;
