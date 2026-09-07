const ContactQuery = require('../models/ContactQuery');

// @desc    Submit a new contact query
// @route   POST /api/contact
// @access  Public
const createQuery = async (req, res) => {
  const { name, email, mobile, message } = req.body;

  try {
    if (!name || !email || !mobile || !message) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }

    const cleanMobile = String(mobile).replace(/\D/g, '');
    if (cleanMobile.length !== 10) {
      return res.status(400).json({ message: 'Mobile number must be exactly 10 digits' });
    }

    if (message.trim().length > 500) {
      return res.status(400).json({ message: 'Message query cannot exceed 500 characters (approx 100 words)' });
    }

    const newQuery = await ContactQuery.create({
      name: name.trim(),
      email: email.trim(),
      mobile: cleanMobile,
      message: message.trim(),
    });

    res.status(201).json({
      message: 'Query submitted successfully! Admin will review your message.',
      query: newQuery,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all contact queries
// @route   GET /api/contact
// @access  Private/Admin
const getQueries = async (req, res) => {
  try {
    const queries = await ContactQuery.find().sort({ createdAt: -1 });
    res.json(queries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update query status (e.g. read/unread)
// @route   PUT /api/contact/:id
// @access  Private/Admin
const updateQueryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const queryItem = await ContactQuery.findById(req.params.id);

    if (!queryItem) {
      return res.status(404).json({ message: 'Query not found' });
    }

    if (status) queryItem.status = status;

    const updated = await queryItem.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a contact query
// @route   DELETE /api/contact/:id
// @access  Private/Admin
const deleteQuery = async (req, res) => {
  try {
    const queryItem = await ContactQuery.findById(req.params.id);

    if (!queryItem) {
      return res.status(404).json({ message: 'Query not found' });
    }

    await queryItem.deleteOne();
    res.json({ message: 'Query deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createQuery,
  getQueries,
  updateQueryStatus,
  deleteQuery,
};
