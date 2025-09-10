const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  patientId: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  note: {
    type: String,
    default: ''
  },
  originalImage: {
    filename: String,
    path: String,
    url: String,
    s3Key: String
  },
  annotatedImage: {
    filename: String,
    path: String,
    url: String,
    s3Key: String
  },
  annotations: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  pdfReport: {
    filename: String,
    path: String,
    url: String,
    s3Key: String
  },
  status: {
    type: String,
    enum: ['uploaded', 'annotated', 'reported'],
    default: 'uploaded'
  },
  adminNotes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Submission', submissionSchema);
