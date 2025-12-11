const User = require('../models/User');
const Feedback = require('../models/Feedback');

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const allowedFields = ['firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 
                          'gender', 'bloodGroup', 'address', 'city', 'state', 'pincode',
                          'emergencyContact', 'emergencyContactName',
                          'specialization', 'qualification', 'experience', 
                          'consultationFee', 'bio'];
    
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({ status: 'success', data: { user } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Upload profile image
exports.uploadProfileImage = async (req, res) => {
  res.status(200).json({ status: 'success', message: 'Upload image - To be implemented with Cloudinary' });
};

// Get all doctors with search and filters
exports.getAllDoctors = async (req, res) => {
  try {
    const { 
      specialization, 
      search, 
      minFee, 
      maxFee, 
      minExperience,
      sortBy = 'createdAt',
      page = 1, 
      limit = 12 
    } = req.query;

    // Build filter query
    const filter = { 
      role: 'doctor', 
      isApproved: true,
      isActive: true 
    };

    // Filter by specialization
    if (specialization && specialization !== 'all') {
      filter.specialization = { $regex: specialization, $options: 'i' };
    }

    // Search by name, specialization, or qualification
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
        { qualification: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by consultation fee range
    if (minFee || maxFee) {
      filter.consultationFee = {};
      if (minFee) filter.consultationFee.$gte = Number(minFee);
      if (maxFee) filter.consultationFee.$lte = Number(maxFee);
    }

    // Filter by minimum experience
    if (minExperience) {
      filter.experience = { $gte: Number(minExperience) };
    }

    // Build sort options
    let sortOptions = {};
    switch (sortBy) {
      case 'experience':
        sortOptions = { experience: -1 };
        break;
      case 'fee-low':
        sortOptions = { consultationFee: 1 };
        break;
      case 'fee-high':
        sortOptions = { consultationFee: -1 };
        break;
      case 'rating':
        sortOptions = { rating: -1 };
        break;
      default:
        sortOptions = { createdAt: -1 };
    }

    // Execute query with pagination
    const doctors = await User.find(filter)
      .select('-password')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count for pagination
    const total = await User.countDocuments(filter);

    // Get rating for each doctor
    const doctorsWithRatings = await Promise.all(
      doctors.map(async (doctor) => {
        const feedbacks = await Feedback.find({ doctorId: doctor._id });
        const avgRating = feedbacks.length > 0
          ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length
          : 0;
        const totalReviews = feedbacks.length;

        return {
          ...doctor.toObject(),
          rating: avgRating.toFixed(1),
          totalReviews
        };
      })
    );

    res.status(200).json({
      status: 'success',
      data: doctorsWithRatings,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Get doctor by ID with full details
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await User.findOne({ 
      _id: req.params.id, 
      role: 'doctor',
      isApproved: true 
    }).select('-password');

    if (!doctor) {
      return res.status(404).json({ status: 'error', message: 'Doctor not found' });
    }

    // Get doctor's ratings and reviews
    const feedbacks = await Feedback.find({ doctorId: doctor._id })
      .populate('patientId', 'name profileImage')
      .sort({ createdAt: -1 })
      .limit(10);

    const avgRating = feedbacks.length > 0
      ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length
      : 0;

    const doctorData = {
      ...doctor.toObject(),
      rating: avgRating.toFixed(1),
      totalReviews: feedbacks.length,
      reviews: feedbacks
    };

    res.status(200).json({ status: 'success', data: doctorData });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Update doctor availability
exports.updateAvailability = async (req, res) => {
  res.status(200).json({ status: 'success', message: 'Update availability - To be implemented' });
};

// Get all patients (for doctors to create prescriptions)
// Only returns patients who have had appointments with the logged-in doctor
exports.getAllPatients = async (req, res) => {
  try {
    const { search, page = 1, limit = 100 } = req.query;
    const Appointment = require('../models/Appointment');

    // For doctors: Get unique patient IDs who have appointments with this doctor
    let patientIds = [];
    
    if (req.user.role === 'doctor') {
      const appointments = await Appointment.find({ 
        doctor: req.user._id 
      }).distinct('patient');
      
      patientIds = appointments;
      
      if (patientIds.length === 0) {
        return res.status(200).json({
          status: 'success',
          results: 0,
          data: {
            patients: [],
            message: 'No patients have booked appointments with you yet',
            pagination: {
              total: 0,
              page: 1,
              pages: 0
            }
          }
        });
      }
    }

    // Build filter query
    const filter = { 
      role: 'patient',
      isActive: true 
    };

    // Add patient IDs filter for doctors
    if (req.user.role === 'doctor') {
      filter._id = { $in: patientIds };
    }

    // Search by name or email
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const skip = (page - 1) * limit;
    
    const patients = await User.find(filter)
      .select('name email phone dateOfBirth gender bloodGroup')
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      results: patients.length,
      data: {
        patients,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Error fetching patients',
      error: error.message 
    });
  }
};
