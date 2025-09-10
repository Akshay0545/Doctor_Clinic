const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const jsPDF = require('jspdf');

const generatePDF = async (submission) => {
  try {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (2 * margin);

    // Header
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Oral Health Screening Report', pageWidth / 2, 30, { align: 'center' });

    // Patient Details Section
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Patient Details:', margin, 50);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(12);
    let yPosition = 65;

    const patientDetails = [
      `Name: ${submission.name}`,
      `Patient ID: ${submission.patientId}`,
      `Email: ${submission.email}`,
      `Upload Date: ${new Date(submission.createdAt).toLocaleDateString()}`,
      `Upload Time: ${new Date(submission.createdAt).toLocaleTimeString()}`
    ];

    patientDetails.forEach(detail => {
      pdf.text(detail, margin, yPosition);
      yPosition += 8;
    });

    // Add original image if available
    if (submission.originalImage && submission.originalImage.path) {
      yPosition += 10;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Original Image:', margin, yPosition);
      yPosition += 10;

      try {
        const imagePath = path.join(__dirname, '..', submission.originalImage.path);
        if (fs.existsSync(imagePath)) {
          const imageData = fs.readFileSync(imagePath);
          const base64Image = imageData.toString('base64');
          
          // Add image to PDF (resize to fit page width)
          const imgWidth = contentWidth;
          const imgHeight = (imgWidth * 0.75); // Maintain aspect ratio
          
          pdf.addImage(`data:image/jpeg;base64,${base64Image}`, 'JPEG', margin, yPosition, imgWidth, imgHeight);
          yPosition += imgHeight + 10;
        }
      } catch (imageError) {
        console.error('Error adding original image:', imageError);
        pdf.text('Original image could not be loaded', margin, yPosition);
        yPosition += 10;
      }
    }

    // Add annotated image if available
    if (submission.annotatedImage && submission.annotatedImage.path) {
      pdf.setFont('helvetica', 'bold');
      pdf.text('Annotated Image:', margin, yPosition);
      yPosition += 10;

      try {
        const annotatedImagePath = path.join(__dirname, '..', submission.annotatedImage.path);
        if (fs.existsSync(annotatedImagePath)) {
          const imageData = fs.readFileSync(annotatedImagePath);
          const base64Image = imageData.toString('base64');
          
          // Add image to PDF (resize to fit page width)
          const imgWidth = contentWidth;
          const imgHeight = (imgWidth * 0.75); // Maintain aspect ratio
          
          pdf.addImage(`data:image/jpeg;base64,${base64Image}`, 'JPEG', margin, yPosition, imgWidth, imgHeight);
          yPosition += imgHeight + 10;
        }
      } catch (imageError) {
        console.error('Error adding annotated image:', imageError);
        pdf.text('Annotated image could not be loaded', margin, yPosition);
        yPosition += 10;
      }
    }

    // Notes section
    if (submission.note || submission.adminNotes) {
      yPosition += 10;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Notes:', margin, yPosition);
      yPosition += 10;

      pdf.setFont('helvetica', 'normal');
      
      if (submission.note) {
        pdf.text('Patient Note:', margin, yPosition);
        yPosition += 8;
        const noteLines = pdf.splitTextToSize(submission.note, contentWidth);
        pdf.text(noteLines, margin, yPosition);
        yPosition += (noteLines.length * 6) + 10;
      }

      if (submission.adminNotes) {
        pdf.text('Admin Notes:', margin, yPosition);
        yPosition += 8;
        const adminNoteLines = pdf.splitTextToSize(submission.adminNotes, contentWidth);
        pdf.text(adminNoteLines, margin, yPosition);
      }
    }

    // Footer
    const footerY = pageHeight - 20;
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'italic');
    pdf.text(`Report generated on: ${new Date().toLocaleString()}`, pageWidth / 2, footerY, { align: 'center' });

    return pdf;
  } catch (error) {
    console.error('PDF generation error:', error);
    throw error;
  }
};

module.exports = { generatePDF };
