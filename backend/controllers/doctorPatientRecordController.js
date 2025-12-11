const DoctorPatientRecord = require('../models/DoctorPatientRecord');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const LabReport = require('../models/LabReport');
const MedicalHistory = require('../models/MedicalHistory');
const User = require('../models/User');

// Get all patients treated by this doctor
exports.getDoctorPatients = async (req, res) => {
  try {
    const doctorId = req.user.id;
    
    const patients = await DoctorPatientRecord.find({ doctor: doctorId })
      .populate('patient', 'firstName lastName email phone dateOfBirth gender bloodGroup')
      .sort('-lastVisitDate');
    
    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (error) {
    console.error('Error fetching doctor patients:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patients',
      error: error.message
    });
  }
};

// Get complete record of a specific patient
exports.getPatientRecord = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const patientId = req.params.patientId;
    
    let record = await DoctorPatientRecord.findOne({ 
      doctor: doctorId, 
      patient: patientId 
    })
      .populate('patient', 'firstName lastName email phone dateOfBirth gender bloodGroup address emergencyContact')
      .populate('appointments.appointmentId')
      .populate('prescriptions.prescriptionId')
      .populate('labTests.testId');
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'No record found for this patient'
      });
    }
    
    // Also get patient's own medical history
    const medicalHistory = await MedicalHistory.findOne({ patient: patientId })
      .select('allergies currentMedications pastConditions chronicConditions surgeries familyHistory');
    
    res.status(200).json({
      success: true,
      data: {
        record,
        medicalHistory
      }
    });
  } catch (error) {
    console.error('Error fetching patient record:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patient record',
      error: error.message
    });
  }
};

// Auto-sync appointment to doctor-patient record
exports.syncAppointmentToRecord = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    
    const appointment = await Appointment.findById(appointmentId)
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName');
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    // Find or create doctor-patient record
    let record = await DoctorPatientRecord.findOne({
      doctor: appointment.doctor._id,
      patient: appointment.patient._id
    });
    
    if (!record) {
      record = new DoctorPatientRecord({
        doctor: appointment.doctor._id,
        patient: appointment.patient._id,
        firstVisitDate: appointment.appointmentDate,
        lastVisitDate: appointment.appointmentDate,
        totalVisits: 0,
        appointments: [],
        prescriptions: [],
        labTests: [],
        doctorNotes: [],
        diagnosisHistory: [],
        allergiesNoted: [],
        vitalSigns: [],
        treatmentPlans: [],
        followUps: [],
        alerts: [],
        tags: []
      });
    }
    
    // Check if appointment already exists
    const appointmentExists = record.appointments.some(
      apt => apt.appointmentId.toString() === appointmentId
    );
    
    if (!appointmentExists) {
      record.appointments.push({
        appointmentId: appointment._id,
        date: appointment.appointmentDate,
        reason: appointment.reason || 'General Consultation',
        status: appointment.status,
        notes: appointment.notes || ''
      });
      
      record.totalVisits += 1;
      record.lastVisitDate = appointment.appointmentDate;
    }
    
    record.lastUpdatedBy = req.user.id;
    await record.save();
    
    res.status(200).json({
      success: true,
      message: 'Appointment synced to patient record',
      data: record
    });
  } catch (error) {
    console.error('Error syncing appointment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync appointment',
      error: error.message
    });
  }
};

// Auto-sync prescription to doctor-patient record
exports.syncPrescriptionToRecord = async (req, res) => {
  try {
    const { prescriptionId } = req.body;
    
    const prescription = await Prescription.findById(prescriptionId)
      .populate('patient')
      .populate('doctor');
    
    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Prescription not found'
      });
    }
    
    // Find or create doctor-patient record
    let record = await DoctorPatientRecord.findOne({
      doctor: prescription.doctor._id,
      patient: prescription.patient._id
    });
    
    if (!record) {
      record = new DoctorPatientRecord({
        doctor: prescription.doctor._id,
        patient: prescription.patient._id,
        firstVisitDate: prescription.prescriptionDate,
        lastVisitDate: prescription.prescriptionDate,
        totalVisits: 1
      });
    }
    
    // Check if prescription already exists
    const prescriptionExists = record.prescriptions.some(
      presc => presc.prescriptionId.toString() === prescriptionId
    );
    
    if (!prescriptionExists) {
      record.prescriptions.push({
        prescriptionId: prescription._id,
        date: prescription.prescriptionDate,
        diagnosis: prescription.diagnosis,
        medicines: prescription.medicines,
        notes: prescription.notes || ''
      });
      
      // Add diagnosis to history if not exists
      if (prescription.diagnosis) {
        const diagnosisExists = record.diagnosisHistory.some(
          diag => diag.diagnosis.toLowerCase() === prescription.diagnosis.toLowerCase()
        );
        
        if (!diagnosisExists) {
          record.diagnosisHistory.push({
            diagnosis: prescription.diagnosis,
            date: prescription.prescriptionDate,
            status: 'ongoing',
            treatment: `Prescribed medications: ${prescription.medicines.map(m => m.name).join(', ')}`
          });
        }
      }
      
      record.lastVisitDate = prescription.prescriptionDate;
    }
    
    record.lastUpdatedBy = req.user.id;
    await record.save();
    
    res.status(200).json({
      success: true,
      message: 'Prescription synced to patient record',
      data: record
    });
  } catch (error) {
    console.error('Error syncing prescription:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync prescription',
      error: error.message
    });
  }
};

// Auto-sync lab test to doctor-patient record
exports.syncLabTestToRecord = async (req, res) => {
  try {
    const { labReportId } = req.body;
    
    const labReport = await LabReport.findById(labReportId)
      .populate('patient')
      .populate('doctor');
    
    if (!labReport) {
      return res.status(404).json({
        success: false,
        message: 'Lab report not found'
      });
    }
    
    // Find or create doctor-patient record
    let record = await DoctorPatientRecord.findOne({
      doctor: labReport.doctor._id,
      patient: labReport.patient._id
    });
    
    if (!record) {
      record = new DoctorPatientRecord({
        doctor: labReport.doctor._id,
        patient: labReport.patient._id,
        firstVisitDate: labReport.testDate,
        lastVisitDate: labReport.testDate,
        totalVisits: 1
      });
    }
    
    // Check if lab test already exists
    const testExists = record.labTests.some(
      test => test.testId.toString() === labReportId
    );
    
    if (!testExists) {
      record.labTests.push({
        testId: labReport._id,
        testName: labReport.testName,
        orderedDate: labReport.testDate,
        reportDate: labReport.reportDate,
        status: labReport.status,
        results: labReport.results || '',
        fileUrl: labReport.fileUrl || ''
      });
    }
    
    record.lastUpdatedBy = req.user.id;
    await record.save();
    
    res.status(200).json({
      success: true,
      message: 'Lab test synced to patient record',
      data: record
    });
  } catch (error) {
    console.error('Error syncing lab test:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync lab test',
      error: error.message
    });
  }
};

// Add doctor's note
exports.addDoctorNote = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { patientId } = req.params;
    const { note, category, important } = req.body;
    
    let record = await DoctorPatientRecord.findOne({ doctor: doctorId, patient: patientId });
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Patient record not found'
      });
    }
    
    record.doctorNotes.push({
      note,
      category: category || 'general',
      important: important || false,
      date: new Date()
    });
    
    record.lastUpdatedBy = req.user.id;
    await record.save();
    
    res.status(200).json({
      success: true,
      message: 'Note added successfully',
      data: record
    });
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add note',
      error: error.message
    });
  }
};

// Add vital signs
exports.addVitalSigns = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { patientId } = req.params;
    const { bloodPressure, heartRate, temperature, weight, height, oxygenSaturation, notes } = req.body;
    
    let record = await DoctorPatientRecord.findOne({ doctor: doctorId, patient: patientId });
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Patient record not found'
      });
    }
    
    // Calculate BMI if height and weight provided
    let bmi = null;
    if (height && weight) {
      const heightInMeters = height / 100;
      bmi = (weight / (heightInMeters * heightInMeters)).toFixed(2);
    }
    
    record.vitalSigns.push({
      date: new Date(),
      bloodPressure,
      heartRate,
      temperature,
      weight,
      height,
      bmi,
      oxygenSaturation,
      notes
    });
    
    record.lastUpdatedBy = req.user.id;
    await record.save();
    
    res.status(200).json({
      success: true,
      message: 'Vital signs added successfully',
      data: record
    });
  } catch (error) {
    console.error('Error adding vital signs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add vital signs',
      error: error.message
    });
  }
};

// Add diagnosis
exports.addDiagnosis = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { patientId } = req.params;
    const { diagnosis, severity, status, treatment, notes } = req.body;
    
    let record = await DoctorPatientRecord.findOne({ doctor: doctorId, patient: patientId });
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Patient record not found'
      });
    }
    
    record.diagnosisHistory.push({
      diagnosis,
      date: new Date(),
      severity: severity || 'moderate',
      status: status || 'active',
      treatment,
      notes
    });
    
    record.lastUpdatedBy = req.user.id;
    await record.save();
    
    res.status(200).json({
      success: true,
      message: 'Diagnosis added successfully',
      data: record
    });
  } catch (error) {
    console.error('Error adding diagnosis:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add diagnosis',
      error: error.message
    });
  }
};

// Add alert
exports.addAlert = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { patientId } = req.params;
    const { type, message, severity } = req.body;
    
    let record = await DoctorPatientRecord.findOne({ doctor: doctorId, patient: patientId });
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Patient record not found'
      });
    }
    
    record.alerts.push({
      type: type || 'other',
      message,
      severity: severity || 'medium',
      date: new Date(),
      acknowledged: false
    });
    
    record.lastUpdatedBy = req.user.id;
    await record.save();
    
    res.status(200).json({
      success: true,
      message: 'Alert added successfully',
      data: record
    });
  } catch (error) {
    console.error('Error adding alert:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add alert',
      error: error.message
    });
  }
};

// Auto-sync all data for a patient
exports.syncAllPatientData = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { patientId } = req.params;
    
    // Get all appointments
    const appointments = await Appointment.find({ doctor: doctorId, patient: patientId });
    
    // Get all prescriptions
    const prescriptions = await Prescription.find({ doctor: doctorId, patient: patientId });
    
    // Get all lab reports
    const labReports = await LabReport.find({ doctor: doctorId, patient: patientId });
    
    // Find or create record
    let record = await DoctorPatientRecord.findOne({ doctor: doctorId, patient: patientId });
    
    if (!record) {
      record = new DoctorPatientRecord({
        doctor: doctorId,
        patient: patientId,
        firstVisitDate: new Date(),
        lastVisitDate: new Date(),
        totalVisits: 0
      });
    }
    
    let syncedItems = 0;
    
    // Sync appointments
    for (const apt of appointments) {
      const exists = record.appointments.some(a => a.appointmentId.toString() === apt._id.toString());
      if (!exists) {
        record.appointments.push({
          appointmentId: apt._id,
          date: apt.appointmentDate,
          reason: apt.reason,
          status: apt.status,
          notes: apt.notes || ''
        });
        syncedItems++;
      }
    }
    
    // Sync prescriptions
    for (const presc of prescriptions) {
      const exists = record.prescriptions.some(p => p.prescriptionId.toString() === presc._id.toString());
      if (!exists) {
        record.prescriptions.push({
          prescriptionId: presc._id,
          date: presc.prescriptionDate,
          diagnosis: presc.diagnosis,
          medicines: presc.medicines,
          notes: presc.notes || ''
        });
        syncedItems++;
      }
    }
    
    // Sync lab tests
    for (const lab of labReports) {
      const exists = record.labTests.some(l => l.testId.toString() === lab._id.toString());
      if (!exists) {
        record.labTests.push({
          testId: lab._id,
          testName: lab.testName,
          orderedDate: lab.testDate,
          reportDate: lab.reportDate,
          status: lab.status,
          results: lab.results || '',
          fileUrl: lab.fileUrl || ''
        });
        syncedItems++;
      }
    }
    
    record.totalVisits = appointments.length;
    if (appointments.length > 0) {
      record.lastVisitDate = appointments[appointments.length - 1].appointmentDate;
    }
    
    record.lastUpdatedBy = req.user.id;
    await record.save();
    
    res.status(200).json({
      success: true,
      message: `Synced ${syncedItems} items successfully`,
      data: record
    });
  } catch (error) {
    console.error('Error syncing all data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync patient data',
      error: error.message
    });
  }
};

// Search patients by name
exports.searchPatients = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { query } = req.query;
    
    const records = await DoctorPatientRecord.find({ doctor: doctorId })
      .populate({
        path: 'patient',
        match: {
          $or: [
            { firstName: { $regex: query, $options: 'i' } },
            { lastName: { $regex: query, $options: 'i' } },
            { email: { $regex: query, $options: 'i' } }
          ]
        }
      });
    
    // Filter out records where patient didn't match
    const filteredRecords = records.filter(record => record.patient);
    
    res.status(200).json({
      success: true,
      count: filteredRecords.length,
      data: filteredRecords
    });
  } catch (error) {
    console.error('Error searching patients:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search patients',
      error: error.message
    });
  }
};
