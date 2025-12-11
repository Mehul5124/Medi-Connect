const express = require('express');
const router = express.Router();
const { protect, doctorOnly } = require('../middleware/authMiddleware');
const Availability = require('../models/Availability');

// @route   GET /api/doctor/availability
// @desc    Get doctor's availability settings
// @access  Private (Doctor)
router.get('/availability', protect, doctorOnly, async (req, res) => {
  try {
    const availability = await Availability.findOne({ doctor: req.user._id });
    
    if (!availability) {
      return res.status(404).json({ message: 'No availability settings found' });
    }

    res.json(availability);
  } catch (error) {
    console.error('Error fetching availability:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/doctor/availability/working-hours
// @desc    Set/Update working hours
// @access  Private (Doctor)
router.post('/availability/working-hours', protect, doctorOnly, async (req, res) => {
  try {
    const { workingHours } = req.body;

    let availability = await Availability.findOne({ doctor: req.user._id });

    if (availability) {
      availability.workingHours = workingHours;
      await availability.save();
    } else {
      availability = await Availability.create({
        doctor: req.user._id,
        workingHours,
        unavailableDates: []
      });
    }

    res.json(availability);
  } catch (error) {
    console.error('Error saving working hours:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/doctor/availability/unavailable-dates
// @desc    Add unavailable date range
// @access  Private (Doctor)
router.post('/availability/unavailable-dates', protect, doctorOnly, async (req, res) => {
  try {
    const { startDate, endDate, reason } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }

    let availability = await Availability.findOne({ doctor: req.user._id });

    const newUnavailableDate = {
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      reason: reason || ''
    };

    if (availability) {
      availability.unavailableDates.push(newUnavailableDate);
      await availability.save();
    } else {
      availability = await Availability.create({
        doctor: req.user._id,
        workingHours: {
          monday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          tuesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          wednesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          thursday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          friday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          saturday: { enabled: false, startTime: '09:00', endTime: '13:00' },
          sunday: { enabled: false, startTime: '09:00', endTime: '13:00' }
        },
        unavailableDates: [newUnavailableDate]
      });
    }

    const addedDate = availability.unavailableDates[availability.unavailableDates.length - 1];
    res.json(addedDate);
  } catch (error) {
    console.error('Error adding unavailable date:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/doctor/availability/unavailable-dates/:id
// @desc    Remove unavailable date range
// @access  Private (Doctor)
router.delete('/availability/unavailable-dates/:id', protect, doctorOnly, async (req, res) => {
  try {
    const availability = await Availability.findOne({ doctor: req.user._id });

    if (!availability) {
      return res.status(404).json({ message: 'Availability settings not found' });
    }

    availability.unavailableDates = availability.unavailableDates.filter(
      date => date._id.toString() !== req.params.id
    );

    await availability.save();
    res.json({ message: 'Unavailable date removed successfully' });
  } catch (error) {
    console.error('Error deleting unavailable date:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/doctor/:doctorId/availability
// @desc    Get specific doctor's availability (for patients booking)
// @access  Public
router.get('/:doctorId/availability', async (req, res) => {
  try {
    const availability = await Availability.findOne({ doctor: req.params.doctorId });
    
    if (!availability) {
      // Return default availability if not set
      return res.json({
        workingHours: {
          monday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          tuesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          wednesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          thursday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          friday: { enabled: true, startTime: '09:00', endTime: '17:00' },
          saturday: { enabled: false, startTime: '09:00', endTime: '13:00' },
          sunday: { enabled: false, startTime: '09:00', endTime: '13:00' }
        },
        unavailableDates: []
      });
    }

    res.json(availability);
  } catch (error) {
    console.error('Error fetching doctor availability:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
