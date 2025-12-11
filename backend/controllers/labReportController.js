const LabReport = require('../models/LabReport');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { sendNotification } = require('../utils/notificationHelper');
const path = require('path');
const fs = require('fs');

// @desc    Upload lab report (Patient only)
// @access  Private/Patient
exports.uploadLabReport = async (req, res) => {
  try {
    const {
      doctor,
      testName,
      testCategory,
      testDate,
      testValue,
      testUnit,
      normalRange,
      patientNotes,
      appointment
    } = req.body;

    // Validate required fields
    if (!doctor || !testName || !testDate) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide doctor, test name, and test date'
      });
    }

    // Validate files
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Please upload at least one report file'
      });
    }

    if (req.files.length > 5) {
      return res.status(400).json({
        status: 'error',
        message: 'Maximum 5 files allowed per report'
      });
    }

    // Verify doctor exists and is a doctor
    const doctorUser = await User.findById(doctor);
    if (!doctorUser || doctorUser.role !== 'doctor') {
      return res.status(404).json({
        status: 'error',
        message: 'Doctor not found'
      });
    }

    // Verify patient has had an appointment with this doctor
    const hasAppointment = await Appointment.findOne({
      patient: req.user._id,
      doctor: doctor,
      status: { $in: ['completed', 'confirmed'] }
    });

    if (!hasAppointment) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only send reports to doctors you have had appointments with'
      });
    }

    // Process uploaded files
    const reportFiles = req.files.map(file => ({
      fileName: file.originalname,
      fileUrl: file.path.replace(/\\/g, '/'), // Normalize path
      fileSize: file.size,
      uploadDate: new Date()
    }));

    // Create lab report
    const labReport = await LabReport.create({
      patient: req.user._id,
      doctor,
      appointment: appointment || null,
      testName,
      testCategory: testCategory || 'Other',
      testDate,
      reportFiles,
      testValue: testValue ? parseFloat(testValue) : undefined,
      testUnit: testUnit || undefined,
      normalRange: normalRange || undefined,
      patientNotes: patientNotes || undefined,
      status: 'uploaded'
    });

    // Populate patient and doctor details
    await labReport.populate('patient', 'firstName lastName email phone');
    await labReport.populate('doctor', 'firstName lastName email specialization');

    // Send notification to doctor
    await sendNotification(
      doctor,
      'lab_result_doctor',
      {
        patientName: `${req.user.firstName} ${req.user.lastName}`,
        testName: testName,
        patientId: req.user._id
      },
      req.user._id,
      labReport._id
    );

    res.status(201).json({
      status: 'success',
      message: 'Lab report uploaded successfully',
      data: { labReport }
    });
  } catch (error) {
    console.error('Error uploading lab report:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error uploading lab report',
      error: error.message
    });
  }
};

// @desc    Get patient's lab reports
// @access  Private/Patient
exports.getMyLabReports = async (req, res) => {
  try {
    const { status, search } = req.query;
    
    const query = { patient: req.user._id };
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.testName = { $regex: search, $options: 'i' };
    }

    const labReports = await LabReport.find(query)
      .populate('doctor', 'firstName lastName specialization email')
      .populate('reviewedBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: labReports.length,
      data: { labReports }
    });
  } catch (error) {
    console.error('Error fetching lab reports:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching lab reports',
      error: error.message
    });
  }
};

// @desc    Get doctor's lab reports (reports sent to them)
// @access  Private/Doctor
exports.getDoctorLabReports = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    
    const query = { doctor: req.user._id };
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      const patients = await User.find({
        role: 'patient',
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      
      query.$or = [
        { patient: { $in: patients.map(p => p._id) } },
        { testName: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    
    const labReports = await LabReport.find(query)
      .populate('patient', 'firstName lastName email phone')
      .populate('reviewedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await LabReport.countDocuments(query);

    // Count by status
    const statusCounts = await LabReport.aggregate([
      { $match: { doctor: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const stats = {
      total,
      uploaded: statusCounts.find(s => s._id === 'uploaded')?.count || 0,
      underReview: statusCounts.find(s => s._id === 'under_review')?.count || 0,
      reviewed: statusCounts.find(s => s._id === 'reviewed_normal')?.count || 0,
      needsAttention: statusCounts.find(s => s._id === 'needs_attention')?.count || 0,
      followUp: statusCounts.find(s => s._id === 'follow_up_required')?.count || 0
    };

    res.status(200).json({
      status: 'success',
      results: labReports.length,
      data: {
        labReports,
        stats,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching doctor lab reports:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching lab reports',
      error: error.message
    });
  }
};

// @desc    Get single lab report by ID
// @access  Private (Patient/Doctor)
exports.getLabReportById = async (req, res) => {
  try {
    const labReport = await LabReport.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone dateOfBirth gender')
      .populate('doctor', 'firstName lastName email specialization phone')
      .populate('reviewedBy', 'firstName lastName');

    if (!labReport) {
      return res.status(404).json({
        status: 'error',
        message: 'Lab report not found'
      });
    }

    // Authorization check
    const isPatient = req.user.role === 'patient' && labReport.patient._id.toString() === req.user._id.toString();
    const isDoctor = req.user.role === 'doctor' && labReport.doctor._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isPatient && !isDoctor && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to view this lab report'
      });
    }

    // Mark as viewed if accessed by doctor
    if (isDoctor && labReport.status === 'uploaded') {
      await labReport.markAsViewed(req.user._id);
    }

    res.status(200).json({
      status: 'success',
      data: { labReport }
    });
  } catch (error) {
    console.error('Error fetching lab report:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching lab report',
      error: error.message
    });
  }
};

// @desc    Review lab report (Doctor only)
// @access  Private/Doctor
exports.reviewLabReport = async (req, res) => {
  try {
    const { doctorNotes, recommendations, status } = req.body;

    const labReport = await LabReport.findById(req.params.id);

    if (!labReport) {
      return res.status(404).json({
        status: 'error',
        message: 'Lab report not found'
      });
    }

    // Check if this doctor is the assigned doctor
    if (labReport.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to review this report'
      });
    }

    // Validate status
    const validStatuses = ['reviewed_normal', 'needs_attention', 'follow_up_required'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid status. Must be one of: reviewed_normal, needs_attention, follow_up_required'
      });
    }

    // Add review
    await labReport.addReview(
      req.user._id,
      doctorNotes,
      recommendations,
      status || 'reviewed_normal'
    );

    // Populate details
    await labReport.populate('patient', 'firstName lastName email');
    await labReport.populate('reviewedBy', 'firstName lastName');

    res.status(200).json({
      status: 'success',
      message: 'Lab report reviewed successfully',
      data: { labReport }
    });
  } catch (error) {
    console.error('Error reviewing lab report:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error reviewing lab report',
      error: error.message
    });
  }
};

// @desc    Get test trends for a patient
// @access  Private (Patient/Doctor)
exports.getTestTrends = async (req, res) => {
  try {
    const { testName } = req.query;
    let patientId = req.query.patientId;

    // If user is patient, use their own ID
    if (req.user.role === 'patient') {
      patientId = req.user._id;
    }

    // If doctor, verify they have access to this patient
    if (req.user.role === 'doctor' && patientId) {
      const hasAppointment = await Appointment.findOne({
        patient: patientId,
        doctor: req.user._id
      });

      if (!hasAppointment) {
        return res.status(403).json({
          status: 'error',
          message: 'Not authorized to view this patient\'s trends'
        });
      }
    }

    if (!testName) {
      return res.status(400).json({
        status: 'error',
        message: 'Test name is required'
      });
    }

    const trends = await LabReport.getTrends(patientId, testName);

    res.status(200).json({
      status: 'success',
      results: trends.length,
      data: { trends }
    });
  } catch (error) {
    console.error('Error fetching test trends:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching test trends',
      error: error.message
    });
  }
};

// @desc    Delete lab report (Patient only - soft delete)
// @access  Private/Patient
exports.deleteLabReport = async (req, res) => {
  try {
    const labReport = await LabReport.findById(req.params.id);

    if (!labReport) {
      return res.status(404).json({
        status: 'error',
        message: 'Lab report not found'
      });
    }

    // Check if patient owns this report
    if (labReport.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this report'
      });
    }

    // Delete files from filesystem
    labReport.reportFiles.forEach(file => {
      const filePath = path.join(__dirname, '..', file.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    await labReport.deleteOne();

    res.status(200).json({
      status: 'success',
      message: 'Lab report deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting lab report:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting lab report',
      error: error.message
    });
  }
};

// @desc    Download lab report file
// @access  Private (Patient/Doctor)
exports.downloadReportFile = async (req, res) => {
  try {
    const { fileIndex } = req.params;
    
    const labReport = await LabReport.findById(req.params.id);

    if (!labReport) {
      return res.status(404).json({
        status: 'error',
        message: 'Lab report not found'
      });
    }

    // Authorization check
    const isPatient = req.user.role === 'patient' && labReport.patient.toString() === req.user._id.toString();
    const isDoctor = req.user.role === 'doctor' && labReport.doctor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isPatient && !isDoctor && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to download this file'
      });
    }

    const file = labReport.reportFiles[parseInt(fileIndex)];
    if (!file) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found'
      });
    }

    const filePath = path.join(__dirname, '..', file.fileUrl);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found on server'
      });
    }

    res.download(filePath, file.fileName);
  } catch (error) {
    console.error('Error downloading file:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error downloading file',
      error: error.message
    });
  }
};
