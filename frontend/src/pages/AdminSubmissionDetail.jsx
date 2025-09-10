import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, FileText, Loader2, User, Mail, Calendar, FileImage } from 'lucide-react';
import AnnotationCanvas from '../components/AnnotationCanvas';
import axios from 'axios';

const AdminSubmissionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSubmission();
  }, [id]);

  const fetchSubmission = async () => {
    try {
      const response = await axios.get(`/api/admin/submissions/${id}`);
      setSubmission(response.data);
    } catch (error) {
      console.error('Error fetching submission:', error);
      setError('Failed to load submission');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAnnotations = async (annotations) => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(`/api/admin/submissions/${id}/annotate`, annotations);
      setSubmission(response.data.submission);
      setSuccess('Annotations saved successfully!');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save annotations');
    } finally {
      setSaving(false);
    }
  };

  const handleGeneratePDF = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(`/api/admin/submissions/${id}/generate-pdf`);
      setSubmission(response.data.submission);
      setSuccess('PDF report generated successfully!');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to generate PDF');
    } finally {
      setSaving(false);
    }
  };

  const downloadPDF = async () => {
    try {
      const response = await axios.get(`/api/admin/submissions/${id}/download`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `dental-report-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      setError('Failed to download PDF');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-gray-600">Loading submission details...</p>
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="space-y-4">
        <Alert variant="destructive">
          <AlertDescription>Submission not found</AlertDescription>
        </Alert>
        <Button onClick={() => navigate('/admin/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  const getStatusVariant = (status) => {
    switch (status) {
      case 'uploaded': return 'warning';
      case 'annotated': return 'info';
      case 'reported': return 'success';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          onClick={() => navigate('/admin/dashboard')}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Submission Details</h1>
          <p className="text-gray-600">Review and annotate patient submission</p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Information */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Patient Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Name</label>
                <p className="text-sm text-gray-900">{submission.name}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Patient ID</label>
                <p className="text-sm text-gray-900">{submission.patientId}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-sm text-gray-900 flex items-center space-x-1">
                  <Mail className="h-3 w-3" />
                  <span>{submission.email}</span>
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <div className="mt-1">
                  <Badge variant={getStatusVariant(submission.status)}>
                    {submission.status.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Created</label>
                <p className="text-sm text-gray-900 flex items-center space-x-1">
                  <Calendar className="h-3 w-3" />
                  <span>{new Date(submission.createdAt).toLocaleString()}</span>
                </p>
              </div>

              {submission.note && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Patient Note</label>
                  <p className="text-sm text-gray-900 mt-1 p-3 bg-gray-50 rounded-md">
                    {submission.note}
                  </p>
                </div>
              )}

              {submission.adminNotes && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Admin Notes</label>
                  <p className="text-sm text-gray-900 mt-1 p-3 bg-blue-50 rounded-md">
                    {submission.adminNotes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Image and Annotation */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileImage className="h-5 w-5" />
                <span>Dental Image Annotation</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {submission.originalImage ? (
                <div className="space-y-4">
                  <AnnotationCanvas
                    imageUrl={`http://localhost:5000${submission.originalImage.url}`}
                    onSave={handleSaveAnnotations}
                    initialAnnotations={submission.annotations}
                  />
                </div>
              ) : (
                <Alert>
                  <AlertDescription>No image available for this submission</AlertDescription>
                </Alert>
              )}

              <div className="flex space-x-3 mt-6">
                {submission.status === 'annotated' && (
                  <Button
                    onClick={handleGeneratePDF}
                    disabled={saving}
                    className="flex items-center space-x-2"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                    <span>{saving ? 'Generating...' : 'Generate PDF Report'}</span>
                  </Button>
                )}

                {submission.status === 'reported' && submission.pdfReport && (
                  <Button
                    variant="outline"
                    onClick={downloadPDF}
                    className="flex items-center space-x-2"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Download PDF Report</span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminSubmissionDetail;
