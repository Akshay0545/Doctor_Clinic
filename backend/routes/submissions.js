const express = require('express');
const path = require('path');
const fs = require('fs');
const Submission = require('../models/Submission');
const { auth, patientAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadToS3, getS3Url } = require('../utils/s3Upload');

const router = express.Router();

// Create submission (Patient only)
router.post('/', auth, patientAuth, upload.single('image'), async (req, res) => {
  try {
    const { name, patientId, email, note } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Image file is required' });
    }

    const submission = new Submission({
      patient: req.user._id,
      name,
      patientId,
      email,
      note,
      originalImage: {
        filename: req.file.filename,
        path: req.file.path,
        url: `/uploads/${req.file.filename}`
      }
    });

    await submission.save();

    // Upload to S3 if configured
    let s3Result = null;
    if (process.env.AWS_S3_BUCKET) {
      const s3Key = `submissions/${submission._id}/original-${req.file.filename}`;
      s3Result = await uploadToS3(req.file.path, s3Key, req.file.mimetype);
      
      if (s3Result.success) {
        submission.originalImage.url = s3Result.url;
        submission.originalImage.s3Key = s3Result.key;
        await submission.save();
      }
    }

    res.status(201).json({
      message: 'Submission created successfully',
      submission
    });
  } catch (error) {
    console.error('Submission creation error:', error);
    res.status(500).json({ message: 'Server error during submission creation' });
  }
});

// Get patient's own submissions
router.get('/my-submissions', auth, patientAuth, async (req, res) => {
  try {
    const submissions = await Submission.find({ patient: req.user._id })
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific submission by ID (Patient can only see their own)
router.get('/:id', auth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Check if patient is trying to access their own submission or if user is admin
    if (req.user.role === 'patient' && submission.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(submission);
  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Download PDF report (Patient can only download their own)
router.get('/:id/download', auth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Check if patient is trying to access their own submission or if user is admin
    if (req.user.role === 'patient' && submission.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!submission.pdfReport || !submission.pdfReport.path) {
      return res.status(404).json({ message: 'PDF report not available' });
    }

    const filePath = path.join(__dirname, '..', submission.pdfReport.path);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'PDF file not found' });
    }

    res.download(filePath, submission.pdfReport.filename);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Server error during download' });
  }
});

module.exports = router;
