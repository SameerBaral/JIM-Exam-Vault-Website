const Paper = require('../models/Paper');
const User = require('../models/User');
const PaperActivity = require('../models/PaperActivity');
const { cloudinary } = require('../config/cloudinary');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

// Synchronous in-memory lock map to eliminate Node.js async race conditions
const recentActivityMap = new Map();

// Helper to record view/download paper activities in MongoDB
const recordActivity = async (paperId, req, action) => {
  try {
    const userId = req.user?._id?.toString() || '';
    const userEmail = req.user?.email || '';
    const userName = req.user ? (req.user.name || req.user.username) : 'Guest Student';
    const ipAddress = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '';
    const lockKey = `${paperId}_${action}_${userId || userEmail || ipAddress}`;

    const now = Date.now();
    const lastTimestamp = recentActivityMap.get(lockKey);

    // Block concurrent / rapid duplicate requests within 10 seconds synchronously before any DB call!
    if (lastTimestamp && now - lastTimestamp < 10000) {
      return;
    }

    recentActivityMap.set(lockKey, now);

    // Periodically clean up old keys from memory
    if (recentActivityMap.size > 1000) {
      for (const [k, time] of recentActivityMap.entries()) {
        if (now - time > 60000) recentActivityMap.delete(k);
      }
    }

    const timestampIST = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    await PaperActivity.create({
      paper: paperId,
      user: req.user?._id || null,
      userName,
      userEmail,
      action,
      ipAddress,
      timestampIST,
    });

    const updateField = action === 'download' ? { downloadsCount: 1 } : { viewsCount: 1 };
    await Paper.findByIdAndUpdate(paperId, { $inc: updateField });
  } catch (err) {
    console.error(`Error logging ${action} activity:`, err.message);
  }
};

// @desc    Upload a new question paper to Cloudinary
// @route   POST /api/papers
// @access  Private/Admin
const uploadPaper = async (req, res) => {
  try {
    const { title, subject, semester, categoryId } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF or image file' });
    }

    if (!title || !subject || !semester || !categoryId) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }

    let pageCount = 1;
    const isPdf = req.file.mimetype === 'application/pdf' || req.file.originalname.toLowerCase().endsWith('.pdf');

    if (isPdf && req.file.filename) {
      try {
        const info = await cloudinary.api.resource(req.file.filename, { pages: true });
        if (info && info.pages) {
          pageCount = info.pages;
        }
      } catch (cloudErr) {
        console.warn('Could not auto-fetch page count from Cloudinary:', cloudErr.message);
      }
    }

    const paper = await Paper.create({
      title,
      subject,
      semester,
      fileUrl: req.file.path, // Cloudinary secure URL
      cloudinaryId: req.file.filename, // Cloudinary public_id
      category: categoryId,
      uploadedBy: req.user._id,
      pageCount,
    });

    res.status(201).json(paper);
  } catch (error) {
    console.error('Error uploading paper to Cloudinary:', error);
    res.status(500).json({ message: error.message || 'Server error uploading paper' });
  }
};

// @desc    Get paper page count and details dynamically
// @route   GET /api/papers/info/:id
// @access  Public/Private
const getPaperInfo = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({ message: 'Paper not found' });
    }

    const isPdf = paper.fileUrl.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return res.json({ ...paper.toObject(), pageCount: 1 });
    }

    if (paper.pageCount && paper.pageCount > 1) {
      return res.json(paper);
    }

    if (paper.cloudinaryId) {
      try {
        const info = await cloudinary.api.resource(paper.cloudinaryId, { pages: true, resource_type: 'image' });
        if (info && info.pages) {
          paper.pageCount = info.pages;
          await paper.save();
        }
      } catch (cloudErr) {
        console.warn('Dynamic page count fetch error:', cloudErr.message);
      }
    }

    res.json(paper);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get papers by category or global search across all folders
// @route   GET /api/papers
// @access  Private
const getPapers = async (req, res) => {
  try {
    const { categoryId, search } = req.query;
    
    let query = {};
    if (search && search.trim() !== '') {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { subject: { $regex: search.trim(), $options: 'i' } },
        { semester: { $regex: search.trim(), $options: 'i' } },
      ];
    } else if (categoryId) {
      query.category = categoryId;
    } else {
      // If root level and no search term, don't show papers at root level
      return res.json([]);
    }

    const papers = await Paper.find(query)
      .populate({
        path: 'category',
        select: 'name parentCategory',
        populate: {
          path: 'parentCategory',
          select: 'name parentCategory',
          populate: {
            path: 'parentCategory',
            select: 'name',
          },
        },
      })
      .populate('uploadedBy', 'name username')
      .sort({ createdAt: -1 });

    res.json(papers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Download paper file directly from Cloudinary or local
// @route   GET /api/papers/download/:id
// @access  Public/Private
const downloadPaper = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({ message: 'Paper not found' });
    }

    // Log download activity in background
    recordActivity(paper._id, req, 'download');

    // Check if local file
    if (paper.fileUrl.includes('localhost') || paper.fileUrl.startsWith('http://127.0.0.1')) {
      const filePath = path.join(__dirname, '../uploads', paper.cloudinaryId);
      if (fs.existsSync(filePath)) {
        const ext = path.extname(paper.cloudinaryId);
        const downloadName = `${paper.title.replace(/[^a-zA-Z0-9_-]/g, '_')}${ext}`;
        return res.download(filePath, downloadName);
      }
    }

    const isPdf = paper.fileUrl.toLowerCase().endsWith('.pdf');
    const isCloudinaryImage = paper.fileUrl.includes('/image/upload/');
    const ext = paper.fileUrl.substring(paper.fileUrl.lastIndexOf('.')) || '.pdf';
    const downloadName = `${paper.title.replace(/[^a-zA-Z0-9_-]/g, '_')}${ext}`;

    let fetchUrl = paper.fileUrl;
    if (isCloudinaryImage && isPdf && paper.cloudinaryId) {
      try {
        fetchUrl = cloudinary.utils.private_download_url(paper.cloudinaryId, 'pdf', {
          resource_type: 'image',
          type: 'upload',
        });
      } catch (e) {
        console.warn('Private download URL fallback:', e.message);
      }
    }

    const response = await axios({
      url: fetchUrl,
      method: 'GET',
      responseType: 'stream',
    });

    res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
    res.setHeader('Content-Type', response.headers['content-type'] || 'application/pdf');
    response.data.pipe(res);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: error.message || 'Error downloading file' });
  }
};

// @desc    View paper file inline (stream PDF directly to browser tab for preview)
// @route   GET /api/papers/view/:id
// @access  Public/Private
const viewPaper = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({ message: 'Paper not found' });
    }

    const isImage = /\.(jpg|jpeg|png|webp)$/i.test(paper.fileUrl);
    const isPdf = paper.fileUrl.toLowerCase().endsWith('.pdf');
    const isCloudinaryImage = paper.fileUrl.includes('/image/upload/');

    // Local file handling
    if (paper.fileUrl.includes('localhost') || paper.fileUrl.startsWith('http://127.0.0.1')) {
      const filePath = path.join(__dirname, '../uploads', paper.cloudinaryId);
      if (fs.existsSync(filePath)) {
        res.setHeader('Content-Type', isImage ? 'image/jpeg' : 'application/pdf');
        res.setHeader('Content-Disposition', 'inline');
        return res.sendFile(filePath);
      }
    }

    let fetchUrl = paper.fileUrl;
    if (isCloudinaryImage && isPdf && paper.cloudinaryId) {
      try {
        fetchUrl = cloudinary.utils.private_download_url(paper.cloudinaryId, 'pdf', {
          resource_type: 'image',
          type: 'upload',
        });
      } catch (e) {
        console.warn('Private view URL fallback:', e.message);
      }
    }

    const response = await axios({
      url: fetchUrl,
      method: 'GET',
      responseType: 'stream',
    });

    const ext = paper.fileUrl.substring(paper.fileUrl.lastIndexOf('.')) || '.pdf';
    const filename = `${paper.title.replace(/[^a-zA-Z0-9_-]/g, '_')}${ext}`;

    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.setHeader('Content-Type', isImage ? (response.headers['content-type'] || 'image/jpeg') : 'application/pdf');
    response.data.pipe(res);
  } catch (error) {
    console.error('View error:', error);
    res.status(500).json({ message: error.message || 'Error viewing file' });
  }
};

// @desc    Update a paper details (Rename / Edit title, subject, semester)
// @route   PUT /api/papers/:id
// @access  Private/Admin
const updatePaper = async (req, res) => {
  try {
    const { title, subject, semester } = req.body;
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({ message: 'Paper not found' });
    }

    if (title) paper.title = title;
    if (subject) paper.subject = subject;
    if (semester) paper.semester = semester;

    const updatedPaper = await paper.save();
    res.json(updatedPaper);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a paper from Cloudinary / Local & DB
// @route   DELETE /api/papers/:id
// @access  Private/Admin
const deletePaper = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({ message: 'Paper not found' });
    }

    // Safely attempt Cloudinary or Local deletion
    if (paper.cloudinaryId) {
      try {
        const localPath = path.join(__dirname, '../uploads', paper.cloudinaryId);
        if (fs.existsSync(localPath)) {
          fs.unlinkSync(localPath);
        }
        await cloudinary.uploader.destroy(paper.cloudinaryId);
        await cloudinary.uploader.destroy(paper.cloudinaryId, { resource_type: 'raw' });
      } catch (cloudErr) {
        console.warn('Cleanup warning (continuing DB delete):', cloudErr.message);
      }
    }

    // Pull deleted paper from all users' savedPapers lists
    await User.updateMany(
      { savedPapers: paper._id },
      { $pull: { savedPapers: paper._id } }
    );

    await paper.deleteOne();
    res.json({ message: 'Paper deleted successfully' });
  } catch (error) {
    console.error('Error deleting paper:', error);
    res.status(500).json({ message: error.message || 'Server error deleting paper' });
  }
};

// @desc    Get paper activity analytics & per-user breakdown
// @route   GET /api/papers/analytics
// @access  Private/Admin
const getPaperAnalytics = async (req, res) => {
  try {
    // Clean up test guest records so analytics displays real student user profiles
    await PaperActivity.deleteMany({ userName: 'Guest Student' });

    // Clean up historical duplicate logs created within 10 seconds of each other
    const allLogs = await PaperActivity.find().sort({ createdAt: 1 });
    const duplicateIds = [];
    for (let i = 0; i < allLogs.length - 1; i++) {
      const current = allLogs[i];
      const next = allLogs[i + 1];
      if (
        current.paper?.toString() === next.paper?.toString() &&
        current.action === next.action &&
        (current.userEmail === next.userEmail || (current.user && current.user.toString() === next.user?.toString())) &&
        Math.abs(new Date(next.createdAt) - new Date(current.createdAt)) <= 10000
      ) {
        duplicateIds.push(next._id);
        i++; // skip next since flagged as duplicate
      }
    }
    if (duplicateIds.length > 0) {
      await PaperActivity.deleteMany({ _id: { $in: duplicateIds } });
    }

    // Sync paper document viewsCount & downloadsCount with actual clean activity records
    const allPapers = await Paper.find();
    for (const p of allPapers) {
      const actualViews = await PaperActivity.countDocuments({ paper: p._id, action: 'view' });
      const actualDownloads = await PaperActivity.countDocuments({ paper: p._id, action: 'download' });
      if (p.viewsCount !== actualViews || p.downloadsCount !== actualDownloads) {
        p.viewsCount = actualViews;
        p.downloadsCount = actualDownloads;
        await p.save();
      }
    }

    const totalViews = await PaperActivity.countDocuments({ action: 'view' });
    const totalDownloads = await PaperActivity.countDocuments({ action: 'download' });

    // Recent activity log (latest 50)
    const recentLogs = await PaperActivity.find()
      .populate('paper', 'title subject semester')
      .populate('user', 'name email username role')
      .sort({ createdAt: -1 })
      .limit(50);

    // Paper wise summary across vault
    const paperSummary = await Paper.find()
      .select('title subject semester viewsCount downloadsCount createdAt')
      .sort({ viewsCount: -1, downloadsCount: -1 });

    res.json({
      totalViews,
      totalDownloads,
      recentLogs,
      paperSummary,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: error.message || 'Error fetching analytics' });
  }
};

// @desc    Explicitly track paper view/preview by authenticated user
// @route   POST /api/papers/track-view/:id
// @access  Public/Private
const trackView = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);
    if (!paper) {
      return res.status(404).json({ message: 'Paper not found' });
    }

    await recordActivity(paper._id, req, 'view');
    res.json({ message: 'View tracked successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Explicitly track paper download by user
// @route   POST /api/papers/track-download/:id
// @access  Public/Private
const trackDownload = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);
    if (!paper) {
      return res.status(404).json({ message: 'Paper not found' });
    }

    await recordActivity(paper._id, req, 'download');
    res.json({ message: 'Download tracked successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Export ALL activity logs as CSV sheet (from inception to present)
// @route   GET /api/papers/analytics/export-logs
// @access  Private/Admin
const exportActivityLogs = async (req, res) => {
  try {
    const allLogs = await PaperActivity.find()
      .populate('paper', 'title subject semester')
      .populate('user', 'name email username role')
      .sort({ createdAt: -1 });

    const escapeCsv = (str) => {
      if (!str) return '""';
      const clean = String(str).replace(/"/g, '""');
      return `"${clean}"`;
    };

    let csvContent = 'Log ID,Timestamp (IST),Student Name,Email Address,Action,Paper Title,Subject,Semester,IP Address\n';

    allLogs.forEach((log, index) => {
      const logNum = allLogs.length - index;
      const timestamp = log.timestampIST || new Date(log.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      const name = log.userName || log.user?.name || 'Guest Student';
      const email = log.userEmail || log.user?.email || 'N/A';
      const action = (log.action || 'view').toUpperCase();
      const paperTitle = log.paper?.title || 'N/A';
      const subject = log.paper?.subject || 'N/A';
      const semester = log.paper?.semester || 'N/A';
      const ip = log.ipAddress || 'N/A';

      csvContent += `${logNum},${escapeCsv(timestamp)},${escapeCsv(name)},${escapeCsv(email)},${escapeCsv(action)},${escapeCsv(paperTitle)},${escapeCsv(subject)},${escapeCsv(semester)},${escapeCsv(ip)}\n`;
    });

    const filename = `JIM_Exam_Vault_All_Activity_Logs_${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(csvContent);
  } catch (error) {
    console.error('Error exporting logs:', error);
    res.status(500).json({ message: error.message || 'Error exporting logs' });
  }
};

module.exports = {
  uploadPaper,
  getPapers,
  getPaperInfo,
  downloadPaper,
  viewPaper,
  trackView,
  trackDownload,
  updatePaper,
  deletePaper,
  getPaperAnalytics,
  exportActivityLogs,
};
