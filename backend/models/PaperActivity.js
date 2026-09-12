const mongoose = require('mongoose');

const paperActivitySchema = new mongoose.Schema(
  {
    paper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Paper',
      required: false,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    userName: {
      type: String,
      default: 'Guest Student',
    },
    userEmail: {
      type: String,
      default: '',
    },
    action: {
      type: String,
      enum: ['view', 'download', 'bookmark_add', 'bookmark_remove', 'login', 'logout'],
      required: true,
    },
    ipAddress: {
      type: String,
      default: '',
    },
    timestampIST: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const PaperActivity = mongoose.model('PaperActivity', paperActivitySchema);

module.exports = PaperActivity;
