const express = require('express');
const router = express.Router();
const Prescription = require('../models/Prescription');
const User = require('../models/User');
const { protect, doctorOnly, patientOnly, adminOnly } = require('../middleware/authMiddleware');

// @route   POST /api/prescriptions/create
// @desc    Create a new prescription (Doctor only)
// @access  Private (Doctor)
router.post('/create', protect, doctorOnly, async (req, res) => {
  try {
    const {
      patientId,
      diagnosis,
      medicines,
      instructions,
      notes,
      digitalSignature,
      appointmentId
    } = req.body;

    // Validate required fields
    if (!patientId || !diagnosis || !medicines || medicines.length === 0 || !digitalSignature) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: patient, diagnosis, medicines, and digital signature'
      });
    }

    // Verify patient exists
    const patient = await User.findById(patientId);
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Create prescription
    const prescription = await Prescription.create({
      doctor: req.user._id,
      patient: patientId,
      diagnosis,
      medicines,
      instructions,
      notes,
      digitalSignature,
      appointment: appointmentId || null,
      prescriptionDate: new Date()
    });

    // Populate doctor and patient details
    await prescription.populate('doctor', 'name email specialization');
    await prescription.populate('patient', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Prescription created successfully',
      prescription
    });
  } catch (error) {
    console.error('Error creating prescription:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating prescription',
      error: error.message
    });
  }
});

// @route   GET /api/prescriptions/doctor
// @desc    Get all prescriptions created by the logged-in doctor
// @access  Private (Doctor)
router.get('/doctor', protect, doctorOnly, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = { doctor: req.user._id };
    
    // Filter by status if provided
    if (status) {
      query.status = status;
    }
    
    // Search by patient name or diagnosis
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

    // Pagination
    const skip = (page - 1) * limit;
    
    const prescriptions = await Prescription.find(query)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Prescription.countDocuments(query);

    res.json({
      success: true,
      prescriptions,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching doctor prescriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching prescriptions',
      error: error.message
    });
  }
});

// @route   GET /api/prescriptions/patient
// @desc    Get all prescriptions for the logged-in patient
// @access  Private (Patient)
router.get('/patient', protect, patientOnly, async (req, res) => {
  try {
    const { status } = req.query;
    
    const query = { 
      patient: req.user._id,
      status: status || 'active' // Only show active by default
    };

    const prescriptions = await Prescription.find(query)
      .populate('doctor', 'name specialization email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      prescriptions
    });
  } catch (error) {
    console.error('Error fetching patient prescriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching prescriptions',
      error: error.message
    });
  }
});

// @route   GET /api/prescriptions/admin/all
// @desc    Get all prescriptions including deleted (Admin only)
// @access  Private (Admin)
router.get('/admin/all', protect, adminOnly, async (req, res) => {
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
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialization email')
      .populate('deletedBy', 'name email')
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

    res.json({
      success: true,
      prescriptions,
      stats,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching admin prescriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching prescriptions',
      error: error.message
    });
  }
});

// @route   GET /api/prescriptions/:id
// @desc    Get a single prescription by ID
// @access  Private (Doctor, Patient, Admin)
router.get('/:id', protect, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('doctor', 'name specialization email phone')
      .populate('patient', 'name email phone dateOfBirth gender')
      .populate('deletedBy', 'name email');

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Prescription not found'
      });
    }

    // Authorization check
    const isDoctor = req.user.role === 'doctor' && prescription.doctor._id.toString() === req.user._id.toString();
    const isPatient = req.user.role === 'patient' && prescription.patient._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDoctor && !isPatient && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this prescription'
      });
    }

    res.json({
      success: true,
      prescription
    });
  } catch (error) {
    console.error('Error fetching prescription:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching prescription',
      error: error.message
    });
  }
});

// @route   DELETE /api/prescriptions/:id
// @desc    Soft delete a prescription (Doctor or Admin only)
// @access  Private (Doctor/Admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Prescription not found'
      });
    }

    // Check authorization
    const isDoctor = req.user.role === 'doctor' && prescription.doctor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDoctor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this prescription'
      });
    }

    // Soft delete
    await prescription.softDelete(req.user._id);

    res.json({
      success: true,
      message: 'Prescription deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting prescription:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting prescription',
      error: error.message
    });
  }
});

// @route   GET /api/prescriptions/:id/download
// @desc    Generate downloadable prescription (PDF data)
// @access  Private (Doctor, Patient, Admin)
router.get('/:id/download', protect, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('doctor', 'name specialization email phone')
      .populate('patient', 'name email phone dateOfBirth gender address');

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Prescription not found'
      });
    }

    // Authorization check
    const isDoctor = req.user.role === 'doctor' && prescription.doctor._id.toString() === req.user._id.toString();
    const isPatient = req.user.role === 'patient' && prescription.patient._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDoctor && !isPatient && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to download this prescription'
      });
    }

    // Return prescription data for frontend to generate PDF
    res.json({
      success: true,
      prescription
    });
  } catch (error) {
    console.error('Error downloading prescription:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading prescription',
      error: error.message
    });
  }
});

module.exports = router;
