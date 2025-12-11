const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendNotification } = require('../utils/notificationHelper');

// Create new appointment
exports.createAppointment = async (req, res) => {
  try {
    const { doctorId, appointmentDate, timeSlot, reason, symptoms } = req.body;

    // Validate required fields
    if (!doctorId || !appointmentDate || !timeSlot) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Doctor, date, and time slot are required' 
      });
    }

    // Check if doctor exists and is approved
    const doctor = await User.findOne({ 
      _id: doctorId, 
      role: 'doctor', 
      isApproved: true 
    });

    if (!doctor) {
      return res.status(404).json({ 
        status: 'error', 
        message: 'Doctor not found or not approved' 
      });
    }

    // Check if slot is already booked
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime: timeSlot,
      status: { $in: ['pending', 'accepted'] }
    });

    if (existingAppointment) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'This time slot is already booked' 
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      patient: req.user.id,
      doctor: doctorId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime: timeSlot,
      reason: reason || 'General consultation',
      symptoms: symptoms || [],
      status: 'pending'
    });

    // Populate patient and doctor details
    await appointment.populate('patient', 'firstName lastName email phone');
    await appointment.populate('doctor', 'firstName lastName email specialization consultationFee');

    // Send notification to doctor
    await sendNotification(
      doctorId,
      'appointment_request',
      {
        patientName: `${req.user.firstName} ${req.user.lastName}`,
        date: new Date(appointmentDate).toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      },
      req.user.id,
      appointment._id
    );

    res.status(201).json({ 
      status: 'success', 
      message: 'Appointment requested successfully',
      data: appointment 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Get my appointments (Patient or Doctor view)
exports.getMyAppointments = async (req, res) => {
  try {
    const { status, upcoming } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Build filter
    const filter = {};
    
    if (userRole === 'patient') {
      filter.patient = userId;
    } else if (userRole === 'doctor') {
      filter.doctor = userId;
    }

    if (status) {
      filter.status = status;
    }

    // Filter for upcoming appointments
    if (upcoming === 'true') {
      filter.appointmentDate = { $gte: new Date() };
      filter.status = { $in: ['pending', 'accepted'] };
    }

    const appointments = await Appointment.find(filter)
      .populate('patient', 'firstName lastName email phone profileImage')
      .populate('doctor', 'firstName lastName email specialization consultationFee profileImage')
      .sort({ appointmentDate: -1 });

    res.status(200).json({ 
      status: 'success', 
      data: appointments,
      count: appointments.length 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Get appointment by ID
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone dateOfBirth gender address profileImage')
      .populate('doctor', 'firstName lastName email specialization qualification consultationFee profileImage');

    if (!appointment) {
      return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    }

    // Check authorization
    const userId = req.user.id;
    if (
      appointment.patient._id.toString() !== userId &&
      appointment.doctor._id.toString() !== userId &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    res.status(200).json({ status: 'success', data: appointment });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Update appointment (Patient can edit date/time for pending or accepted appointments)
exports.updateAppointment = async (req, res) => {
  try {
    const { appointmentDate, appointmentTime } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    }

    // Check if user is the patient
    if (appointment.patient.toString() !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    // Only pending or accepted appointments can be edited
    if (appointment.status !== 'pending' && appointment.status !== 'accepted') {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Only pending or accepted appointments can be edited' 
      });
    }

    // Check if new slot is available
    if (appointmentDate && appointmentTime) {
      const existingAppointment = await Appointment.findOne({
        _id: { $ne: appointment._id }, // Exclude current appointment
        doctor: appointment.doctor,
        appointmentDate: new Date(appointmentDate),
        appointmentTime: appointmentTime,
        status: { $in: ['pending', 'accepted'] }
      });

      if (existingAppointment) {
        return res.status(400).json({ 
          status: 'error', 
          message: 'This time slot is already booked' 
        });
      }

      // Store previous status for notification
      const previousStatus = appointment.status;

      appointment.appointmentDate = new Date(appointmentDate);
      appointment.appointmentTime = appointmentTime;
      
      // If appointment was accepted, reset to pending for doctor to review again
      if (appointment.status === 'accepted') {
        appointment.status = 'pending';
      }

      await appointment.save();
      await appointment.populate('patient', 'firstName lastName email');
      await appointment.populate('doctor', 'firstName lastName email specialization');

      // Notify doctor about the change
      const notificationMessage = previousStatus === 'accepted' 
        ? `${appointment.patient.firstName} ${appointment.patient.lastName} has rescheduled their appointment. Please review and accept again.`
        : `${appointment.patient.firstName} ${appointment.patient.lastName} has updated their appointment request.`;

      await Notification.create({
        recipient: appointment.doctor._id,
        title: 'Appointment Rescheduled',
        message: notificationMessage,
        type: 'appointment',
        relatedId: appointment._id
      });

      // Prepare response message based on status change
      const responseMessage = previousStatus === 'accepted'
        ? 'Appointment rescheduled. Status changed to pending - awaiting doctor approval.'
        : 'Appointment updated successfully';

      return res.status(200).json({ 
        status: 'success', 
        message: responseMessage,
        data: appointment,
        statusChanged: previousStatus === 'accepted'
      });
    } else {
      await appointment.save();
      await appointment.populate('patient', 'firstName lastName email');
      await appointment.populate('doctor', 'firstName lastName email specialization');
    }

    res.status(200).json({ 
      status: 'success', 
      message: 'Appointment updated successfully',
      data: appointment 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Doctor accepts appointment
exports.acceptAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    }

    // Check if user is the doctor
    if (appointment.doctor.toString() !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    if (appointment.status !== 'pending') {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Only pending appointments can be accepted' 
      });
    }

    appointment.status = 'accepted';
    await appointment.save();

    await appointment.populate('patient', 'firstName lastName email');
    await appointment.populate('doctor', 'firstName lastName specialization');

    // Send notification to patient
    await sendNotification(
      appointment.patient._id,
      'appointment_accepted',
      {
        doctorName: `${appointment.doctor.firstName} ${appointment.doctor.lastName}`,
        date: appointment.appointmentDate.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric'
        }) + ' at ' + appointment.appointmentTime
      },
      req.user.id,
      appointment._id
    );

    res.status(200).json({ 
      status: 'success', 
      message: 'Appointment confirmed',
      data: appointment 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Doctor rejects appointment
exports.rejectAppointment = async (req, res) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    }

    if (appointment.doctor.toString() !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    appointment.status = 'rejected';
    appointment.cancelReason = reason || 'Rejected by doctor';
    await appointment.save();

    await appointment.populate('patient', 'firstName lastName email');
    await appointment.populate('doctor', 'firstName lastName');

    // Send notification to patient
    await sendNotification(
      appointment.patient._id,
      'appointment_rejected',
      {
        doctorName: `${appointment.doctor.firstName} ${appointment.doctor.lastName}`,
        date: appointment.appointmentDate.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric'
        }),
        reason: appointment.cancelReason
      },
      req.user.id,
      appointment._id
    );

    res.status(200).json({ 
      status: 'success', 
      message: 'Appointment rejected',
      data: appointment 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Patient cancels appointment
exports.cancelAppointment = async (req, res) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    }

    // Check if user is the patient or doctor
    if (
      appointment.patient.toString() !== req.user.id &&
      appointment.doctor.toString() !== req.user.id
    ) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Cannot cancel this appointment' 
      });
    }

    appointment.status = 'cancelled';
    appointment.cancelReason = reason || 'Cancelled by user';
    await appointment.save();

    await appointment.populate('patient', 'firstName lastName');
    await appointment.populate('doctor', 'firstName lastName');

    // Notify the other party
    const notifyUserId = req.user.id === appointment.patient._id.toString() 
      ? appointment.doctor._id 
      : appointment.patient._id;

    const cancelledBy = req.user.id === appointment.patient._id.toString()
      ? `${appointment.patient.firstName} ${appointment.patient.lastName}`
      : `Dr. ${appointment.doctor.firstName} ${appointment.doctor.lastName}`;

    // Send notification to the other party
    await sendNotification(
      notifyUserId,
      'appointment_cancelled',
      {
        cancelledBy: cancelledBy,
        date: appointment.appointmentDate.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric'
        }) + ' at ' + appointment.appointmentTime,
        role: req.user.role === 'patient' ? 'doctor' : 'patient'
      },
      req.user.id,
      appointment._id
    );

    res.status(200).json({ 
      status: 'success', 
      message: 'Appointment cancelled',
      data: appointment 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Doctor completes appointment
exports.completeAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    }

    if (appointment.doctor.toString() !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    if (appointment.status !== 'accepted') {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Only accepted appointments can be completed' 
      });
    }

    appointment.status = 'completed';
    await appointment.save();

    await appointment.populate('patient', 'firstName lastName email');
    await appointment.populate('doctor', 'firstName lastName');

    // Send notification to patient
    await sendNotification(
      appointment.patient._id,
      'appointment_completed',
      {
        doctorName: `${appointment.doctor.firstName} ${appointment.doctor.lastName}`
      },
      req.user.id,
      appointment._id
    );

    res.status(200).json({ 
      status: 'success', 
      message: 'Appointment completed',
      data: appointment 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Add doctor notes
exports.addDoctorNotes = async (req, res) => {
  try {
    const { notes } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ status: 'error', message: 'Appointment not found' });
    }

    if (appointment.doctor.toString() !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Not authorized' });
    }

    appointment.doctorNotes = notes;
    await appointment.save();

    res.status(200).json({ 
      status: 'success', 
      message: 'Notes added successfully',
      data: appointment 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Get all appointments (Admin only)
exports.getAllAppointments = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const filter = {};
    if (status) filter.status = status;

    const appointments = await Appointment.find(filter)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName email specialization')
      .sort({ appointmentDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(filter);

    res.status(200).json({ 
      status: 'success', 
      data: appointments,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
