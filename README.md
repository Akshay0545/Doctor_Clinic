# Dental Screening Reports - MERN Application

A comprehensive MERN (MongoDB, Express.js, React, Node.js) application for dental screening reports with image annotation and PDF generation capabilities.

## Features

### Core Features
- **Authentication & Authorization**: JWT-based auth with role-based access control (Patient/Admin)
- **Patient Upload Flow**: Patients can upload dental images with basic details
- **Admin Annotation System**: Interactive canvas for drawing annotations (rectangles, circles, arrows, freehand)
- **PDF Report Generation**: Automated PDF reports with patient details, annotated images, and notes
- **File Management**: Local storage with optional AWS S3 integration

### User Roles
- **Patients**: Upload images, view submissions, download reports
- **Admins**: Review all submissions, annotate images, generate PDF reports

### Technical Features
- **Frontend**: React with Vite, Material-UI components, Canvas-based annotation
- **Backend**: Express.js with MongoDB, JWT authentication, file upload handling
- **Image Processing**: Canvas-based annotation with multiple drawing tools
- **PDF Generation**: jsPDF with embedded images and formatted content
- **Optional S3 Integration**: Cloud storage for all files (original images, annotated images, PDFs)

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- AWS Account (optional, for S3 integration)

## Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd dental-screening-reports
```

### 2. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Environment Configuration
Create a `.env` file in the root directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/dental-screening

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here

# Server Port
PORT=5000

# AWS S3 Configuration (Optional - for bonus feature)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-s3-bucket-name

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:3000
```

### 4. Database Setup
Make sure MongoDB is running on your system. The application will automatically create the necessary collections.

## Running the Application

### Development Mode
```bash
# Start both backend and frontend concurrently
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

### Manual Start
```bash
# Start backend only
npm run server

# Start frontend only (in another terminal)
cd frontend
npm run dev
```

## Usage

### 1. User Registration/Login
- Navigate to `http://localhost:3000`
- Register as either a Patient or Admin
- Patients need to provide a Patient ID
- Login with your credentials

### 2. Patient Workflow
1. **Upload Submission**:
   - Click "New Submission" on the dashboard
   - Fill in patient details (Name, Patient ID, Email)
   - Add optional notes
   - Upload a dental image (JPG, PNG, etc.)
   - Submit the form

2. **View Submissions**:
   - See all your submissions with status indicators
   - View original images
   - Download PDF reports when available

### 3. Admin Workflow
1. **Review Submissions**:
   - View all patient submissions in the dashboard
   - See submission statistics and status overview

2. **Annotate Images**:
   - Click on a submission to open the annotation interface
   - Use drawing tools (Rectangle, Circle, Arrow, Freehand)
   - Add admin notes
   - Save annotations

3. **Generate Reports**:
   - After annotation, generate PDF reports
   - Download and share reports with patients

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Submissions (Patient)
- `POST /api/submissions` - Create new submission
- `GET /api/submissions/my-submissions` - Get patient's submissions
- `GET /api/submissions/:id` - Get specific submission
- `GET /api/submissions/:id/download` - Download PDF report

### Admin
- `GET /api/admin/submissions` - Get all submissions
- `GET /api/admin/submissions/:id` - Get submission details
- `POST /api/admin/submissions/:id/annotate` - Save annotations
- `POST /api/admin/submissions/:id/generate-pdf` - Generate PDF report
- `GET /api/admin/submissions/:id/download` - Download PDF report

## File Structure

```
dental-screening-reports/
├── backend/
│   ├── middleware/
│   │   ├── auth.js          # JWT authentication middleware
│   │   └── upload.js        # File upload configuration
│   ├── models/
│   │   ├── User.js          # User model (Patient/Admin)
│   │   └── Submission.js    # Submission model
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── submissions.js   # Patient submission routes
│   │   └── admin.js         # Admin routes
│   ├── utils/
│   │   ├── pdfGenerator.js  # PDF generation utility
│   │   ├── imageProcessor.js # Image annotation processing
│   │   └── s3Upload.js      # AWS S3 integration
│   ├── uploads/             # Local file storage
│   └── server.js            # Express server setup
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx           # Main layout component
│   │   │   ├── ProtectedRoute.jsx   # Route protection
│   │   │   └── AnnotationCanvas.jsx # Drawing canvas
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx      # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.jsx            # Login/Register page
│   │   │   ├── PatientDashboard.jsx # Patient dashboard
│   │   │   ├── AdminDashboard.jsx   # Admin dashboard
│   │   │   └── AdminSubmissionDetail.jsx # Annotation interface
│   │   └── App.jsx                  # Main app component
│   └── vite.config.js               # Vite configuration
├── package.json
└── README.md
```

## AWS S3 Integration (Bonus Feature)

To enable S3 integration:

1. **Create S3 Bucket**:
   - Create a new S3 bucket in your AWS account
   - Configure bucket permissions for public read access

2. **Configure Environment Variables**:
   ```env
   AWS_ACCESS_KEY_ID=your-access-key
   AWS_SECRET_ACCESS_KEY=your-secret-key
   AWS_REGION=your-region
   AWS_S3_BUCKET=your-bucket-name
   ```

3. **Benefits**:
   - All files (original images, annotated images, PDFs) stored in cloud
   - Direct S3 URLs in database and PDF reports
   - Scalable file storage
   - CDN integration possible

## Development Notes

### Technologies Used
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, Multer, jsPDF, Canvas
- **Frontend**: React, Vite, Material-UI, React Router, Axios
- **Optional**: AWS SDK for S3 integration

### Key Features Implementation
- **Annotation Canvas**: HTML5 Canvas with mouse event handling for drawing tools
- **PDF Generation**: jsPDF with embedded base64 images and formatted text
- **File Upload**: Multer middleware with file type validation and size limits
- **Authentication**: JWT tokens with role-based route protection
- **Image Processing**: Canvas-based annotation overlay on original images

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running
   - Check connection string in `.env` file

2. **File Upload Issues**:
   - Check file size limits (10MB default)
   - Ensure uploads directory exists
   - Verify file type restrictions

3. **Canvas Drawing Issues**:
   - Ensure image is fully loaded before drawing
   - Check browser compatibility for Canvas API

4. **PDF Generation Errors**:
   - Verify image file paths
   - Check base64 encoding for images
   - Ensure sufficient memory for large images

### Performance Considerations
- Large images may slow down annotation interface
- PDF generation with high-resolution images may take time
- Consider image compression for better performance

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please create an issue in the repository or contact the development team.
