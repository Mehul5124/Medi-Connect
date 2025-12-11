const Prescription = require('../models/Prescription');
const User = require('../models/User');
const { sendNotification } = require('../utils/notificationHelper');

// @desc    Create a new prescription (Doctor only)
// @access  Private/Doctor
exports.createPrescription = async (req, res) => {
  try {
    const {
      patient,
      diagnosis,
      medicines,
      instructions,
      notes,
      digitalSignature,
      appointment
    } = req.body;

    // Validate required fields
    if (!patient || !diagnosis || !medicines || medicines.length === 0 || !digitalSignature) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide all required fields: patient, diagnosis, medicines, and digital signature'
      });
    }

    // Verify patient exists and is a patient
    const patientUser = await User.findById(patient);
    if (!patientUser || patientUser.role !== 'patient') {
      return res.status(404).json({
        status: 'error',
        message: 'Patient not found'
      });
    }

    // Create prescription
    const prescription = await Prescription.create({
      doctor: req.user._id,
      patient,
      diagnosis,
      medicines,
      instructions,
      notes,
      digitalSignature,
      appointment: appointment || null,
      prescriptionDate: new Date()
    });

    // Populate doctor and patient details
    await prescription.populate('doctor', 'firstName lastName email specialization');
    await prescription.populate('patient', 'firstName lastName email phone');

    // Send notification to patient
    await sendNotification(
      patient,
      'prescription_ready',
      {
        doctorName: `${req.user.firstName} ${req.user.lastName}`
      },
      req.user._id,
      prescription._id
    );

    res.status(201).json({
      status: 'success',
      message: 'Prescription created successfully. Note: Prescriptions cannot be edited once created.',
      data: { prescription }
    });
  } catch (error) {
    console.error('Error creating prescription:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error creating prescription',
      error: error.message
    });
  }
};

// @desc    Upload prescription file
// @access  Private/Doctor
exports.uploadPrescriptionFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No file uploaded'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'File uploaded successfully',
      data: {
        fileUrl: req.file.path || req.file.filename
      }
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error uploading file',
      error: error.message
    });
  }
};

// @desc    Update prescription (NOT ALLOWED - only soft delete)
// @access  Private/Doctor
exports.updatePrescription = async (req, res) => {
  res.status(403).json({
    status: 'error',
    message: 'Prescriptions cannot be modified after creation. Please create a new prescription instead or soft delete this one.'
  });
};

// @desc    Get patient's own prescriptions
// @access  Private/Patient
exports.getMyPrescriptions = async (req, res) => {
  try {
    const { status } = req.query;
    
    const query = { 
      patient: req.user._id,
      status: status || 'active' // Only show active by default
    };

    const prescriptions = await Prescription.find(query)
      .populate('doctor', 'firstName lastName specialization email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: prescriptions.length,
      data: { prescriptions }
    });
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching prescriptions',
      error: error.message
    });
  }
};

// @desc    Get a single prescription by ID
// @access  Private (Doctor/Patient/Admin)
exports.getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('doctor', 'firstName lastName specialization email phone')
      .populate('patient', 'firstName lastName email phone dateOfBirth gender')
      .populate('deletedBy', 'firstName lastName email');

    if (!prescription) {
      return res.status(404).json({
        status: 'error',
        message: 'Prescription not found'
      });
    }

    // Authorization check
    const isDoctor = req.user.role === 'doctor' && prescription.doctor._id.toString() === req.user._id.toString();
    const isPatient = req.user.role === 'patient' && prescription.patient._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDoctor && !isPatient && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to view this prescription'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { prescription }
    });
  } catch (error) {
    console.error('Error fetching prescription:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching prescription',
      error: error.message
    });
  }
};

// @desc    Download prescription
// @access  Private (Doctor/Patient/Admin)
exports.downloadPrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('doctor', 'firstName lastName specialization email phone')
      .populate('patient', 'firstName lastName email phone dateOfBirth gender address');

    if (!prescription) {
      return res.status(404).json({
        status: 'error',
        message: 'Prescription not found'
      });
    }

    // Log for debugging
    console.log('Download - Prescription Doctor:', prescription.doctor);
    console.log('Download - Prescription Patient:', prescription.patient);

    // Authorization check
    const isDoctor = req.user.role === 'doctor' && prescription.doctor._id.toString() === req.user._id.toString();
    const isPatient = req.user.role === 'patient' && prescription.patient._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDoctor && !isPatient && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to download this prescription'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { prescription }
    });
  } catch (error) {
    console.error('Error downloading prescription:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error downloading prescription',
      error: error.message
    });
  }
};

// @desc    Get all prescriptions (Admin only)
// @access  Private/Admin
exports.getAllPrescriptions = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    
    // Build query - admin can see ALL including deleted
    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    // Search functionality
    if (search) {
      const users = await User.find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      
      query.$or = [
        { patient: { $in: users.map(u => u._id) } },
        { doctor: { $in: users.map(u => u._id) } },
        { diagnosis: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    
    const prescriptions = await Prescription.find(query)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName specialization email')
      .populate('deletedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Prescription.countDocuments(query);

    // Get statistics
    const stats = {
      total: await Prescription.countDocuments(),
      active: await Prescription.countDocuments({ status: 'active' }),
      deleted: await Prescription.countDocuments({ status: 'deleted' })
    };

    res.status(200).json({
      status: 'success',
      results: prescriptions.length,
      data: {
        prescriptions,
        stats,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching prescriptions',
      error: error.message
    });
  }
};

// @desc    Get doctor's prescriptions
// @access  Private/Doctor
exports.getDoctorPrescriptions = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    
    const query = { doctor: req.user._id };
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      const patients = await User.find({
        role: 'patient',
        name: { $regex: search, $options: 'i' }
      }).select('_id');
      
      query.$or = [
        { patient: { $in: patients.map(p => p._id) } },
        { diagnosis: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    
    const prescriptions = await Prescription.find(query)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName specialization')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Prescription.countDocuments(query);

    res.status(200).json({
      status: 'success',
      results: prescriptions.length,
      data: {
        prescriptions,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching doctor prescriptions:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching prescriptions',
      error: error.message
    });
  }
};

// @desc    Soft delete a prescription
// @access  Private/Doctor/Admin
exports.deletePrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({
        status: 'error',
        message: 'Prescription not found'
      });
    }

    // Check authorization
    const isDoctor = req.user.role === 'doctor' && prescription.doctor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDoctor && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this prescription'
      });
    }

    // Soft delete
    await prescription.softDelete(req.user._id);

    res.status(200).json({
      status: 'success',
      message: 'Prescription deleted successfully. It will remain in admin records.'
    });
  } catch (error) {
    console.error('Error deleting prescription:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting prescription',
      error: error.message
    });
  }
};
