const express = require('express');
const path = require('path');
const fs = require('fs');
const Submission = require('../models/Submission');
const { auth, adminAuth } = require('../middleware/auth');
const { generatePDF } = require('../utils/pdfGenerator');
const { processAnnotatedImage } = require('../utils/imageProcessor');
const { uploadToS3, getS3Url } = require('../utils/s3Upload');

const router = express.Router();

// Get all submissions (Admin only)
router.get('/submissions', auth, adminAuth, async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate('patient', 'name email patientId')
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    console.error('Get all submissions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific submission for annotation (Admin only)
router.get('/submissions/:id', auth, adminAuth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('patient', 'name email patientId');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    res.json(submission);
  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Save annotations (Admin only)
router.post('/submissions/:id/annotate', auth, adminAuth, async (req, res) => {
  try {
    const { annotations, adminNotes } = req.body;
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Process annotated image if annotations exist
    if (annotations && submission.originalImage && submission.originalImage.path) {
      const originalImagePath = path.join(__dirname, '..', submission.originalImage.path);
      const annotatedImagePath = path.join(__dirname, '..', 'uploads', `annotated-${submission._id}.jpg`);
      
      try {
        await processAnnotatedImage(originalImagePath, annotations, annotatedImagePath);
        
        // Upload annotated image to S3 if configured
        let s3Result = null;
        if (process.env.AWS_S3_BUCKET) {
          const s3Key = `submissions/${submission._id}/annotated-${submission._id}.jpg`;
          s3Result = await uploadToS3(annotatedImagePath, s3Key, 'image/jpeg');
        }
        
        submission.annotatedImage = {
          filename: `annotated-${submission._id}.jpg`,
          path: `uploads/annotated-${submission._id}.jpg`,
          url: s3Result?.success ? s3Result.url : `/uploads/annotated-${submission._id}.jpg`,
          s3Key: s3Result?.success ? s3Result.key : null
        };
      } catch (imageError) {
        console.error('Image processing error:', imageError);
        return res.status(500).json({ message: 'Error processing annotated image' });
      }
    }

    // Update submission
    submission.annotations = annotations || {};
    submission.adminNotes = adminNotes || '';
    submission.status = 'annotated';

    await submission.save();

    res.json({
      message: 'Annotations saved successfully',
      submission
    });
  } catch (error) {
    console.error('Save annotations error:', error);
    res.status(500).json({ message: 'Server error during annotation save' });
  }
});

// Generate PDF report (Admin only)
router.post('/submissions/:id/generate-pdf', auth, adminAuth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('patient', 'name email patientId');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    if (submission.status !== 'annotated') {
      return res.status(400).json({ message: 'Submission must be annotated before generating PDF' });
    }

    // Generate PDF
    const pdf = await generatePDF(submission);
    
    // Save PDF to file
    const pdfFilename = `report-${submission._id}.pdf`;
    const pdfPath = path.join(__dirname, '..', 'uploads', pdfFilename);
    pdf.save(pdfPath);

    // Upload PDF to S3 if configured
    let s3Result = null;
    if (process.env.AWS_S3_BUCKET) {
      const s3Key = `submissions/${submission._id}/report-${submission._id}.pdf`;
      s3Result = await uploadToS3(pdfPath, s3Key, 'application/pdf');
    }

    // Update submission with PDF info
    submission.pdfReport = {
      filename: pdfFilename,
      path: `uploads/${pdfFilename}`,
      url: s3Result?.success ? s3Result.url : `/uploads/${pdfFilename}`,
      s3Key: s3Result?.success ? s3Result.key : null
    };
    submission.status = 'reported';

    await submission.save();

    res.json({
      message: 'PDF report generated successfully',
      submission
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ message: 'Server error during PDF generation' });
  }
});

// Download PDF report (Admin only)
router.get('/submissions/:id/download', auth, adminAuth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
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
