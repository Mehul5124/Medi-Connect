import { useEffect, useRef } from 'react';
import api from '../utils/api';

/**
 * Polling fallback for medicine reminders when push notifications fail
 * Checks every 30 seconds for reminders that should trigger in the next minute
 */
const useReminderPolling = () => {
  const notifiedReminders = useRef(new Set());
  const intervalRef = useRef(null);

  useEffect(() => {
    const checkReminders = async () => {
      try {
        const response = await api.get('/reminders?status=active');
        const reminders = Array.isArray(response.data) ? response.data : (response.data.reminders || []);

        if (!Array.isArray(reminders) || reminders.length === 0) {
          return;
        }

        const now = new Date();
        const currentDay = now.getDay();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        // Check next minute too (in case we're at :59 seconds)
        const nextMinute = new Date(now.getTime() + 60000);
        const nextTime = `${String(nextMinute.getHours()).padStart(2, '0')}:${String(nextMinute.getMinutes()).padStart(2, '0')}`;

        reminders.forEach((reminder) => {
          // Check if reminder should trigger today
          if (!reminder.daysOfWeek.includes(currentDay)) {
            return;
          }

          // Check each time slot
          reminder.timeSlots.forEach((slot) => {
            const reminderKey = `${reminder._id}-${slot.time}`;
            
            // If time matches (current or next minute) and we haven't notified yet
            if ((slot.time === currentTime || slot.time === nextTime) && 
                !notifiedReminders.current.has(reminderKey)) {
              
              // Show notification
              if (Notification.permission === 'granted') {
                const mealTimingText = reminder.mealTiming ? ` - ${reminder.mealTiming.replace('-', ' ')}` : '';
                
                new Notification(`💊 Time to take ${reminder.medicineName}`, {
                  body: `Dosage: ${reminder.dosage}${mealTimingText}${slot.label ? ` (${slot.label})` : ''}`,
                  icon: '/manifest.json',
                  badge: '/manifest.json',
                  tag: `reminder-${reminder._id}-${slot.time}`,
                  requireInteraction: true,
                  vibrate: [200, 100, 200]
                });

                console.log('🔔 Reminder notification shown (polling fallback):', reminder.medicineName);
              }

              // Mark as notified
              notifiedReminders.current.add(reminderKey);

              // Clear after 2 minutes to allow for next occurrence
              setTimeout(() => {
                notifiedReminders.current.delete(reminderKey);
              }, 120000);
            }
          });
        });
      } catch (error) {
        console.error('Error checking reminders:', error);
      }
    };

    // Check immediately on mount
    checkReminders();

    // Then check every 30 seconds
    intervalRef.current = setInterval(checkReminders, 30000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);
};

export default useReminderPolling;
