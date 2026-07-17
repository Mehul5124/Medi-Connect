const cron = require('node-cron');
const MedicineReminder = require('../models/MedicineReminder');
const PushSubscription = require('../models/PushSubscription');
const webpush = require('web-push');

// Configure VAPID keys for push notifications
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
  console.log('✅ Web Push configured with VAPID keys');
} else {
  console.warn('⚠️ VAPID keys not found. Push notifications will not work.');
}

/**
 * Start the medicine reminder scheduler
 * Runs every minute to check for reminders that need to be sent
 */
const startReminderScheduler = () => {
  // Schedule task to run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5); // Format: "HH:MM"
      const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
      
      console.log(`🔍 Checking reminders at ${currentTime} on day ${currentDay}...`);

      // Find all active reminders that match current day and time
      const reminders = await MedicineReminder.find({
        isActive: true,
        daysOfWeek: currentDay,
        startDate: { $lte: now },
        endDate: { $gte: now }
      }).populate('patient', 'name email');

      if (reminders.length === 0) {
        return; // No reminders to process
      }

      console.log(`📋 Found ${reminders.length} active reminders to check`);

      for (const reminder of reminders) {
        // Check if this reminder has a time slot for current time
        const matchingSlot = reminder.timeSlots.find(slot => slot.time === currentTime);
        
        if (!matchingSlot) {
          console.log(`⏭️ ${reminder.medicineName} - No time slot for ${currentTime}`);
          continue; // This reminder doesn't have a slot for current time
        }

        console.log(`⏰ Processing: ${reminder.medicineName} at ${currentTime} (${matchingSlot.label || 'No label'})`);

        // Check if patient is populated
        if (!reminder.patient || !reminder.patient._id) {
          console.log(`⚠️ Patient not found for reminder ${reminder._id}`);
          continue;
        }

        // Check if already taken today at this time
        const wasTaken = reminder.wasTakenAt(currentTime);
        if (wasTaken) {
          console.log(`✓ ${reminder.medicineName} already taken at ${currentTime}`);
          continue;
        }

        // Check if notification already sent recently (within last 2 minutes)
        const recentNotification = reminder.notificationsSent.find(notif => {
          const sentTime = new Date(notif.sentAt);
          const timeDiff = (now - sentTime) / 1000 / 60; // minutes
          return notif.scheduledTime === currentTime && timeDiff < 2;
        });

        if (recentNotification) {
          console.log(`⏭️ Notification already sent for ${reminder.medicineName} at ${currentTime}`);
          continue;
        }

        // Get all active push subscriptions for this patient
        const subscriptions = await PushSubscription.find({
          user: reminder.patient._id
        });

        if (subscriptions.length === 0) {
          console.log(`⚠️ No active subscriptions for ${reminder.patient.name || reminder.patient.email || 'user ' + reminder.patient._id}`);
          console.log(`💡 User needs to enable push notifications in the app`);
          continue;
        }

        // Prepare notification payload
        const mealTimingText = reminder.mealTiming ? ` - ${reminder.mealTiming.replace('-', ' ')}` : '';
        const payload = JSON.stringify({
          type: 'medicine-reminder',
          title: `💊 Time to take ${reminder.medicineName}`,
          body: `Dosage: ${reminder.dosage}${mealTimingText}${matchingSlot.label ? ` (${matchingSlot.label})` : ''}`,
          icon: '/manifest.json',
          badge: '/manifest.json',
          tag: `reminder-${reminder._id}-${currentTime.replace(':', '')}`,
          data: {
            reminderId: reminder._id.toString(),
            scheduledTime: currentTime,
            link: '/patient/medicine-reminders'
          }
        });

        // Send notification to all user's devices
        let sentCount = 0;
        let failedCount = 0;

        for (const subscription of subscriptions) {
          try {
            await webpush.sendNotification(subscription, payload);
            sentCount++;
            console.log(`✅ Notification sent to device ${subscription._id}`);
          } catch (error) {
            failedCount++;
            console.error(`❌ Failed to send notification to device ${subscription._id}:`, error.message);

            // If subscription is expired or invalid (410 Gone), delete it
            if (error.statusCode === 410 || error.statusCode === 404) {
              console.log(`🗑️ Deleting expired subscription ${subscription._id}`);
              await PushSubscription.findByIdAndDelete(subscription._id);
            }
          }
        }

        // Log notification in reminder
        await MedicineReminder.findByIdAndUpdate(reminder._id, {
          $push: {
            notificationsSent: {
              sentAt: now,
              scheduledTime: currentTime,
              status: sentCount > 0 ? 'sent' : 'failed'
            }
          }
        });

        console.log(`📬 Reminder: ${reminder.medicineName} - Sent: ${sentCount}, Failed: ${failedCount}`);
      }

    } catch (error) {
      console.error('❌ Reminder scheduler error:', error);
    }
  });

  console.log('🚀 Medicine reminder scheduler started - checking every minute');
};

/**
 * Check for upcoming refills and send alerts
 * Runs once daily at 9:00 AM
 */
const startRefillAlertScheduler = () => {
  // Run at 9:00 AM every day
  cron.schedule('0 9 * * *', async () => {
    try {
      console.log('🔍 Checking for refill alerts...');

      const now = new Date();
      const reminders = await MedicineReminder.find({
        isActive: true,
        refillDate: { $exists: true, $ne: null }
      }).populate('patient', 'name email');

      for (const reminder of reminders) {
        // Check if refill is needed (uses virtual getter)
        if (reminder.needsRefill) {
          const daysUntilRefill = Math.ceil(
            (new Date(reminder.refillDate) - now) / (1000 * 60 * 60 * 24)
          );

          // Get user's push subscriptions
          const subscriptions = await PushSubscription.find({
            user: reminder.patient._id
          });

          const payload = JSON.stringify({
            type: 'refill-alert',
            title: `🔔 Refill Reminder: ${reminder.medicineName}`,
            body: `Your medicine needs refill in ${daysUntilRefill} day${daysUntilRefill > 1 ? 's' : ''}`,
            icon: '/logo192.png',
            badge: '/logo192.png',
            tag: `refill-${reminder._id}`,
            data: {
              reminderId: reminder._id.toString(),
              link: '/patient/medicine-reminders'
            }
          });

          // Send to all devices
          for (const subscription of subscriptions) {
            try {
              await webpush.sendNotification(subscription, payload);
              console.log(`✅ Refill alert sent for ${reminder.medicineName}`);
            } catch (error) {
              if (error.statusCode === 410) {
                await PushSubscription.findByIdAndDelete(subscription._id);
              }
            }
          }
        }
      }

    } catch (error) {
      console.error('❌ Refill alert scheduler error:', error);
    }
  });

  console.log('🚀 Refill alert scheduler started - runs daily at 9:00 AM');
};

/**
 * Start all schedulers
 */
const startAllSchedulers = () => {
  startReminderScheduler();
  startRefillAlertScheduler();
};

module.exports = {
  startReminderScheduler,
  startRefillAlertScheduler,
  startAllSchedulers
};
