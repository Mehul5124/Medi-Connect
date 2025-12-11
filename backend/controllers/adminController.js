const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Feedback = require('../models/Feedback');

// Get Dashboard Statistics
exports.getDashboardStats = async (req, res) => {
  try {
    // Get counts for dashboard
    const totalUsers = await User.countDocuments();
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await User.countDocuments({ role: 'doctor', isApproved: true });
    const pendingDoctors = await User.countDocuments({ role: 'doctor', isApproved: false });
    
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    
    const totalFeedback = await Feedback.countDocuments();
    const avgRating = await Feedback.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);

    // Get recent registrations (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentUsers = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

    res.status(200).json({
      status: 'success',
      data: {
        totalUsers,
        totalPatients,
        totalDoctors,
        pendingDoctors,
        totalAppointments,
        pendingAppointments,
        completedAppointments,
        totalFeedback,
        averageRating: avgRating.length > 0 ? avgRating[0].avgRating.toFixed(1) : 0,
        recentUsers
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Get All Users (with filters)
exports.getAllUsers = async (req, res) => {
  try {
    const { role, isActive, search, page = 1, limit = 10 } = req.query;
    
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: { users, total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Get User By ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Update User
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Delete User
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }
    res.status(200).json({ status: 'success', message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Get Pending Doctors (waiting for approval)
exports.getPendingDoctors = async (req, res) => {
  try {
    const pendingDoctors = await User.find({ 
      role: 'doctor', 
      isApproved: false 
    }).select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      data: pendingDoctors,
      count: pendingDoctors.length
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Approve Doctor
exports.approveDoctor = async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);
    
    if (!doctor) {
      return res.status(404).json({ status: 'error', message: 'Doctor not found' });
    }

    if (doctor.role !== 'doctor') {
      return res.status(400).json({ status: 'error', message: 'User is not a doctor' });
    }

    doctor.isApproved = true;
    doctor.isActive = true;
    await doctor.save();

    // TODO: Send email notification to doctor
    // You can implement email service later using nodemailer

    res.status(200).json({
      status: 'success',
      message: 'Doctor approved successfully',
      data: doctor
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Reject Doctor
exports.rejectDoctor = async (req, res) => {
  try {
    const { reason } = req.body;
    const doctor = await User.findById(req.params.id);
    
    if (!doctor) {
      return res.status(404).json({ status: 'error', message: 'Doctor not found' });
    }

    if (doctor.role !== 'doctor') {
      return res.status(400).json({ status: 'error', message: 'User is not a doctor' });
    }

    // You can either delete the account or mark it as rejected
    // Option 1: Delete the account
    await User.findByIdAndDelete(req.params.id);

    // TODO: Send rejection email with reason
    // You can implement email service later using nodemailer

    res.status(200).json({
      status: 'success',
      message: 'Doctor application rejected',
      reason: reason || 'Application rejected by admin'
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Get Appointments Overview
exports.getAppointmentsOverview = async (req, res) => { 
  res.status(200).json({ status: 'success', message: 'To be implemented' }); 
};

// Get System Logs
exports.getSystemLogs = async (req, res) => { 
  res.status(200).json({ status: 'success', message: 'To be implemented' }); 
};

// Get Revenue Analytics
exports.getRevenueAnalytics = async (req, res) => { 
  res.status(200).json({ status: 'success', message: 'To be implemented' }); 
};

// Get User Analytics
exports.getUserAnalytics = async (req, res) => { 
  res.status(200).json({ status: 'success', message: 'To be implemented' }); 
};
