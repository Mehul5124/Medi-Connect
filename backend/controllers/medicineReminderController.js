const MedicineReminder = require('../models/MedicineReminder');
const PushSubscription = require('../models/PushSubscription');
const webpush = require('web-push');

// VAPID keys configuration (these should be in .env)
const vapidKeys = {
  publicKey: process.env.VAPID_PUBLIC_KEY,
  privateKey: process.env.VAPID_PRIVATE_KEY
};

if (vapidKeys.publicKey && vapidKeys.privateKey) {
  webpush.setVapidDetails(
    'mailto:' + (process.env.ADMIN_EMAIL || 'admin@mediconnect.com'),
    vapidKeys.publicKey,
    vapidKeys.privateKey
  );
}

// Create a new medicine reminder
exports.createReminder = async (req, res) => {
  try {
    const {
      medicineName,
      dosage,
      frequency,
      timeSlots,
      daysOfWeek,
      startDate,
      endDate,
      refillDate,
      refillQuantity,
      refillReminderDays,
      instructions,
      mealTiming
    } = req.body;

    const reminder = await MedicineReminder.create({
      patient: req.user._id,
      medicineName,
      dosage,
      frequency,
      timeSlots,
      daysOfWeek,
      startDate,
      endDate,
      refillDate,
      refillQuantity,
      refillReminderDays,
      instructions,
      mealTiming
    });

    res.status(201).json({
      success: true,
      message: 'Medicine reminder created successfully',
      reminder
    });
  } catch (error) {
    console.error('Create reminder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create reminder'
    });
  }
};

// Get all reminders for current user
exports.getReminders = async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    
    let query = { patient: req.user._id };
    
    if (status === 'active') {
      query.isActive = true;
      query.endDate = { $gte: new Date() };
    } else if (status === 'inactive') {
      query.$or = [
        { isActive: false },
        { endDate: { $lt: new Date() } }
      ];
    }
    
    if (startDate && endDate) {
      query.startDate = { $lte: new Date(endDate) };
      query.endDate = { $gte: new Date(startDate) };
    }

    const reminders = await MedicineReminder.find(query)
      .sort({ startDate: -1, createdAt: -1 });

    // Get today's schedule for each active reminder
    const remindersWithSchedule = reminders.map(reminder => {
      const reminderObj = reminder.toObject({ virtuals: true });
      if (reminder.isActiveToday()) {
        reminderObj.todaySchedule = reminder.getTodaySchedule();
      }
      return reminderObj;
    });

    res.json({
      success: true,
      reminders: remindersWithSchedule
    });
  } catch (error) {
    console.error('Get reminders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reminders'
    });
  }
};

// Get a single reminder
exports.getReminder = async (req, res) => {
  try {
    const { id } = req.params;
    
    const reminder = await MedicineReminder.findOne({
      _id: id,
      patient: req.user._id
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    const reminderObj = reminder.toObject({ virtuals: true });
    if (reminder.isActiveToday()) {
      reminderObj.todaySchedule = reminder.getTodaySchedule();
    }

    res.json({
      success: true,
      reminder: reminderObj
    });
  } catch (error) {
    console.error('Get reminder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reminder'
    });
  }
};

// Update a reminder
exports.updateReminder = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const reminder = await MedicineReminder.findOneAndUpdate(
      { _id: id, patient: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    res.json({
      success: true,
      message: 'Reminder updated successfully',
      reminder
    });
  } catch (error) {
    console.error('Update reminder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update reminder'
    });
  }
};

// Delete a reminder
exports.deleteReminder = async (req, res) => {
  try {
    const { id } = req.params;

    const reminder = await MedicineReminder.findOneAndDelete({
      _id: id,
      patient: req.user._id
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    res.json({
      success: true,
      message: 'Reminder deleted successfully'
    });
  } catch (error) {
    console.error('Delete reminder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete reminder'
    });
  }
};

// Mark a dose as taken
exports.markAsTaken = async (req, res) => {
  try {
    const { id } = req.params;
    const { scheduledTime, status = 'taken', notes = '' } = req.body;

    const reminder = await MedicineReminder.findOne({
      _id: id,
      patient: req.user._id
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    await reminder.markAsTaken(scheduledTime, status, notes);

    res.json({
      success: true,
      message: 'Dose marked successfully',
      reminder
    });
  } catch (error) {
    console.error('Mark as taken error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark dose'
    });
  }
};

// Get reminder history
exports.getHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate, status } = req.query;

    const reminder = await MedicineReminder.findOne({
      _id: id,
      patient: req.user._id
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    let history = reminder.takenHistory;

    // Filter by date range
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      history = history.filter(entry => {
        const entryDate = new Date(entry.scheduledTime);
        return entryDate >= start && entryDate <= end;
      });
    }

    // Filter by status
    if (status) {
      history = history.filter(entry => entry.status === status);
    }

    // Sort by scheduled time descending
    history.sort((a, b) => new Date(b.scheduledTime) - new Date(a.scheduledTime));

    res.json({
      success: true,
      history
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch history'
    });
  }
};

// Get refill alerts
exports.getRefillAlerts = async (req, res) => {
  try {
    const reminders = await MedicineReminder.find({
      patient: req.user._id,
      isActive: true,
      refillDate: { $exists: true, $ne: null }
    });

    const alerts = reminders
      .map(reminder => reminder.toObject({ virtuals: true }))
      .filter(reminder => reminder.needsRefill);

    res.json({
      success: true,
      alerts
    });
  } catch (error) {
    console.error('Get refill alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch refill alerts'
    });
  }
};

// Subscribe to push notifications
exports.subscribePush = async (req, res) => {
  try {
    // PushSubscription object structure:
    // { endpoint, expirationTime, keys: { p256dh, auth } }
    const subscriptionData = req.body;
    const { endpoint, keys } = subscriptionData;

    if (!endpoint || !keys || !keys.p256dh || !keys.auth) {
      console.error('Invalid subscription data:', subscriptionData);
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription data'
      });
    }

    // Check if subscription already exists
    let subscription = await PushSubscription.findOne({ endpoint });

    if (subscription) {
      // Update existing subscription
      subscription.user = req.user._id;
      subscription.keys = keys;
      subscription.lastUsed = new Date();
      subscription.userAgent = req.headers['user-agent'];
      await subscription.save();
      console.log(`✅ Updated push subscription for ${req.user.email}`);
    } else {
      // Create new subscription
      subscription = await PushSubscription.create({
        user: req.user._id,
        endpoint,
        keys,
        userAgent: req.headers['user-agent']
      });
      console.log(`✅ Created new push subscription for ${req.user.email}`);
    }

    res.json({
      success: true,
      message: 'Subscribed to push notifications successfully'
    });
  } catch (error) {
    console.error('Subscribe push error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to subscribe to notifications'
    });
  }
};

// Unsubscribe from push notifications
exports.unsubscribePush = async (req, res) => {
  try {
    const { endpoint } = req.body;

    await PushSubscription.findOneAndUpdate(
      { endpoint, user: req.user._id },
      { isActive: false }
    );

    res.json({
      success: true,
      message: 'Unsubscribed from push notifications'
    });
  } catch (error) {
    console.error('Unsubscribe push error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unsubscribe'
    });
  }
};

// Send push notification (internal use)
exports.sendPushNotification = async (userId, payload) => {
  try {
    const subscriptions = await PushSubscription.find({
      user: userId,
      isActive: true
    });

    const notificationPayload = JSON.stringify(payload);

    const results = await Promise.allSettled(
      subscriptions.map(sub =>
        webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys
          },
          notificationPayload
        )
      )
    );

    // Update subscription status if failed
    results.forEach(async (result, index) => {
      if (result.status === 'rejected') {
        const sub = subscriptions[index];
        if (result.reason.statusCode === 410) {
          // Subscription expired
          await PushSubscription.findByIdAndUpdate(sub._id, { isActive: false });
        }
      }
    });

    return { success: true, sent: results.filter(r => r.status === 'fulfilled').length };
  } catch (error) {
    console.error('Send push notification error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = exports;
