const DoctorPatientRecord = require('../models/DoctorPatientRecord');
const MedicalHistory = require('../models/MedicalHistory');
const Prescription = require('../models/Prescription');
const LabReport = require('../models/LabReport');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// ============ MEDICAL RECORDS MANAGEMENT ============

// Get all patient medical histories
exports.getAllPatientRecords = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    
    let query = {};
    
    // Build population query
    let medicalHistories = MedicalHistory.find(query)
      .populate('patient', 'firstName lastName email phone dateOfBirth gender bloodGroup')
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // If search is provided, first find matching patients
    if (search) {
      const patients = await User.find({
        role: 'patient',
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      
      const patientIds = patients.map(p => p._id);
      query.patient = { $in: patientIds };
      
      medicalHistories = MedicalHistory.find(query)
        .populate('patient', 'firstName lastName email phone dateOfBirth gender bloodGroup')
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit));
    }

    const records = await medicalHistories;
    const total = await MedicalHistory.countDocuments(query);

    res.json({
      success: true,
      records,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all patient records error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patient records'
    });
  }
};

// Get specific patient's complete medical history
exports.getPatientMedicalHistory = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Get medical history
    const medicalHistory = await MedicalHistory.findOne({ patient: patientId })
      .populate('patient', 'firstName lastName email phone dateOfBirth gender bloodGroup address');

    if (!medicalHistory) {
      return res.status(404).json({
        success: false,
        message: 'Medical history not found'
      });
    }

    // Get all doctor-patient records
    const doctorRecords = await DoctorPatientRecord.find({ patient: patientId })
      .populate('doctor', 'firstName lastName specialization qualification')
      .sort({ lastVisitDate: -1 });

    // Get all prescriptions
    const prescriptions = await Prescription.find({ patient: patientId })
      .populate('doctor', 'firstName lastName specialization')
      .sort({ createdAt: -1 })
      .limit(50);

    // Get all lab reports
    const labReports = await LabReport.find({ patient: patientId })
      .populate('orderedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(50);

    // Get all appointments
    const appointments = await Appointment.find({ patient: patientId })
      .populate('doctor', 'firstName lastName specialization')
      .sort({ appointmentDate: -1 })
      .limit(50);

    res.json({
      success: true,
      data: {
        medicalHistory,
        doctorRecords,
        prescriptions,
        labReports,
        appointments
      }
    });
  } catch (error) {
    console.error('Get patient medical history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patient medical history'
    });
  }
};

// Get all doctor-patient records
exports.getAllDoctorPatientRecords = async (req, res) => {
  try {
    const { doctorId, patientId, page = 1, limit = 20 } = req.query;
    
    let query = {};
    if (doctorId) query.doctor = doctorId;
    if (patientId) query.patient = patientId;

    const records = await DoctorPatientRecord.find(query)
      .populate('doctor', 'firstName lastName specialization qualification')
      .populate('patient', 'firstName lastName email phone dateOfBirth gender')
      .sort({ lastVisitDate: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await DoctorPatientRecord.countDocuments(query);

    res.json({
      success: true,
      records,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get doctor-patient records error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch doctor-patient records'
    });
  }
};

// Get specific doctor-patient record
exports.getDoctorPatientRecord = async (req, res) => {
  try {
    const { recordId } = req.params;

    const record = await DoctorPatientRecord.findById(recordId)
      .populate('doctor', 'firstName lastName specialization qualification email phone')
      .populate('patient', 'firstName lastName email phone dateOfBirth gender bloodGroup')
      .populate('appointments.appointmentId')
      .populate('prescriptions.prescriptionId')
      .populate('labTests.testId');

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    res.json({
      success: true,
      record
    });
  } catch (error) {
    console.error('Get doctor-patient record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch record'
    });
  }
};

// Get all prescriptions
exports.getAllPrescriptions = async (req, res) => {
  try {
    const { doctorId, patientId, search, page = 1, limit = 20 } = req.query;
    
    let query = {};
    if (doctorId) query.doctor = doctorId;
    if (patientId) query.patient = patientId;
    if (search) query.diagnosis = { $regex: search, $options: 'i' };

    const prescriptions = await Prescription.find(query)
      .populate('doctor', 'firstName lastName specialization')
      .populate('patient', 'firstName lastName email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Prescription.countDocuments(query);

    res.json({
      success: true,
      prescriptions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all prescriptions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch prescriptions'
    });
  }
};

// Get specific prescription
exports.getPrescription = async (req, res) => {
  try {
    const { prescriptionId } = req.params;

    const prescription = await Prescription.findById(prescriptionId)
      .populate('doctor', 'firstName lastName specialization qualification email phone')
      .populate('patient', 'firstName lastName email phone dateOfBirth gender bloodGroup')
      .populate('appointment');

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Prescription not found'
      });
    }

    res.json({
      success: true,
      prescription
    });
  } catch (error) {
    console.error('Get prescription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch prescription'
    });
  }
};

// Get all lab reports
exports.getAllLabReports = async (req, res) => {
  try {
    const { patientId, status, page = 1, limit = 20 } = req.query;
    
    let query = {};
    if (patientId) query.patient = patientId;
    if (status) query.status = status;

    const labReports = await LabReport.find(query)
      .populate('patient', 'firstName lastName email phone')
      .populate('orderedBy', 'firstName lastName specialization')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await LabReport.countDocuments(query);

    res.json({
      success: true,
      labReports,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all lab reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch lab reports'
    });
  }
};

// Get specific lab report
exports.getLabReport = async (req, res) => {
  try {
    const { reportId } = req.params;

    const labReport = await LabReport.findById(reportId)
      .populate('patient', 'firstName lastName email phone dateOfBirth gender bloodGroup')
      .populate('orderedBy', 'firstName lastName specialization qualification email phone');

    if (!labReport) {
      return res.status(404).json({
        success: false,
        message: 'Lab report not found'
      });
    }

    res.json({
      success: true,
      labReport
    });
  } catch (error) {
    console.error('Get lab report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch lab report'
    });
  }
};

// ============ STATISTICS & ANALYTICS ============

// Get medical records statistics
exports.getMedicalRecordsStats = async (req, res) => {
  try {
    // Total counts
    const totalPatientRecords = await MedicalHistory.countDocuments();
    const totalPrescriptions = await Prescription.countDocuments();
    const totalLabReports = await LabReport.countDocuments();
    const totalDoctorPatientRecords = await DoctorPatientRecord.countDocuments();

    // Records created today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const prescriptionsToday = await Prescription.countDocuments({
      createdAt: { $gte: today }
    });
    
    const labReportsToday = await LabReport.countDocuments({
      createdAt: { $gte: today }
    });

    // Lab reports by status
    const labReportsByStatus = await LabReport.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Most common diagnoses (from prescriptions)
    const commonDiagnoses = await Prescription.aggregate([
      {
        $group: {
          _id: '$diagnosis',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Most active doctors (by number of prescriptions)
    const activeDoctors = await Prescription.aggregate([
      {
        $group: {
          _id: '$doctor',
          prescriptionCount: { $sum: 1 }
        }
      },
      { $sort: { prescriptionCount: -1 } },
      { $limit: 10 }
    ]);

    // Populate doctor details
    await User.populate(activeDoctors, {
      path: '_id',
      select: 'firstName lastName specialization'
    });

    res.json({
      success: true,
      stats: {
        totals: {
          patientRecords: totalPatientRecords,
          prescriptions: totalPrescriptions,
          labReports: totalLabReports,
          doctorPatientRecords: totalDoctorPatientRecords
        },
        today: {
          prescriptions: prescriptionsToday,
          labReports: labReportsToday
        },
        labReportsByStatus,
        commonDiagnoses,
        activeDoctors: activeDoctors.map(d => ({
          doctor: d._id,
          prescriptionCount: d.prescriptionCount
        }))
      }
    });
  } catch (error) {
    console.error('Get medical records stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
};

// Search across all medical records
exports.searchMedicalRecords = async (req, res) => {
  try {
    const { query, type, page = 1, limit = 20 } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    let results = {};

    // Search in prescriptions
    if (!type || type === 'prescriptions') {
      const prescriptions = await Prescription.find({
        $or: [
          { diagnosis: { $regex: query, $options: 'i' } },
          { 'medicines.name': { $regex: query, $options: 'i' } }
        ]
      })
        .populate('doctor', 'firstName lastName specialization')
        .populate('patient', 'firstName lastName')
        .limit(parseInt(limit));
      
      results.prescriptions = prescriptions;
    }

    // Search in lab reports
    if (!type || type === 'labReports') {
      const labReports = await LabReport.find({
        $or: [
          { testName: { $regex: query, $options: 'i' } },
          { results: { $regex: query, $options: 'i' } }
        ]
      })
        .populate('patient', 'firstName lastName')
        .populate('orderedBy', 'firstName lastName')
        .limit(parseInt(limit));
      
      results.labReports = labReports;
    }

    // Search in medical histories
    if (!type || type === 'medicalHistory') {
      const medicalHistories = await MedicalHistory.find({
        $or: [
          { 'allergies.allergen': { $regex: query, $options: 'i' } },
          { 'currentMedications.medicationName': { $regex: query, $options: 'i' } },
          { 'pastConditions.condition': { $regex: query, $options: 'i' } },
          { 'chronicConditions.condition': { $regex: query, $options: 'i' } }
        ]
      })
        .populate('patient', 'firstName lastName')
        .limit(parseInt(limit));
      
      results.medicalHistories = medicalHistories;
    }

    res.json({
      success: true,
      results
    });
  } catch (error) {
    console.error('Search medical records error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search medical records'
    });
  }
};

// Export patient medical records (for data portability)
exports.exportPatientRecords = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Get all patient data
    const medicalHistory = await MedicalHistory.findOne({ patient: patientId })
      .populate('patient')
      .lean();
    
    const prescriptions = await Prescription.find({ patient: patientId })
      .populate('doctor')
      .lean();
    
    const labReports = await LabReport.find({ patient: patientId })
      .populate('orderedBy')
      .lean();
    
    const appointments = await Appointment.find({ patient: patientId })
      .populate('doctor')
      .lean();

    const exportData = {
      exportDate: new Date(),
      patient: medicalHistory?.patient,
      medicalHistory,
      prescriptions,
      labReports,
      appointments
    };

    res.json({
      success: true,
      data: exportData
    });
  } catch (error) {
    console.error('Export patient records error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export patient records'
    });
  }
};
