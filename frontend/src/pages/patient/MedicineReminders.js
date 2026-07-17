import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiClock, FiCalendar, FiAlertCircle, FiBell, FiCheck } from 'react-icons/fi';
import AddReminderModal from '../../components/Reminders/AddReminderModal';
import useReminderPolling from '../../hooks/useReminderPolling';

const MedicineReminders = () => {
  // Polling fallback for when push notifications fail
  useReminderPolling();
  const [reminders, setReminders] = useState([]);
  const [refillAlerts, setRefillAlerts] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  );

  const navigate = useNavigate();

  useEffect(() => {
    fetchReminders();
    fetchRefillAlerts();
    checkPushSupport();
  }, []);

  const checkPushSupport = async () => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        setPushEnabled(!!subscription);
      } catch (error) {
        console.error('Error checking push support:', error);
      }
    }
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support notifications');
      return;
    }

    if (Notification.permission === 'granted') {
      await subscribeToPush();
      return;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === 'granted') {
        await subscribeToPush();
      }
    } else {
      alert('Notifications are blocked. Please enable them in your browser settings.');
    }
  };

  const subscribeToPush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      alert('Push notifications are not supported in this browser');
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      
      // Check if already subscribed
      let subscription = await registration.pushManager.getSubscription();
      
      if (!subscription) {
        // Subscribe to push notifications
        const publicKey = process.env.REACT_APP_VAPID_PUBLIC_KEY || 
          'BOJMNibli63EchQCJRiFbJax3Mg88T1HqdHMGeJT9VkpIZXD_N-pLAZ63CdiAd9ZzkISuyIF049d5EvUuOnf0LI';
        
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey)
        });
      }

      // Send subscription to backend
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
      
      console.log('📤 Sending subscription to backend:', subscription);
      console.log('📤 Subscription endpoint:', subscription.endpoint);
      console.log('📤 Subscription keys:', subscription.toJSON().keys);
      
      const response = await fetch(`${baseUrl}/api/reminders/push/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(subscription.toJSON())
      });

      console.log('📥 Response status:', response.status);
      const responseData = await response.json();
      console.log('📥 Response data:', responseData);

      if (response.ok) {
        setPushEnabled(true);
        alert('✓ Push notifications enabled! You will receive reminders even when the app is closed.');
      } else {
        throw new Error(responseData.message || 'Failed to save subscription');
      }
    } catch (error) {
      console.error('Error subscribing to push:', error);
      alert('Failed to enable push notifications: ' + error.message);
    }
  };

  const urlBase64ToUint8Array = (base64String) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/\-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const fetchReminders = async () => {
    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
      const response = await fetch(`${baseUrl}/api/reminders?status=active`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Backend returns { success, reminders: [...] }
        setReminders(Array.isArray(data.reminders) ? data.reminders : (Array.isArray(data) ? data : []));
      } else {
        console.error('Failed to fetch reminders:', response.status);
        setReminders([]);
      }
    } catch (error) {
      console.error('Error fetching reminders:', error);
      setReminders([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRefillAlerts = async () => {
    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
      const response = await fetch(`${baseUrl}/api/reminders/alerts/refill`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Backend returns { success, alerts: [...] }
        setRefillAlerts(Array.isArray(data.alerts) ? data.alerts : (Array.isArray(data) ? data : []));
      } else {
        console.error('Failed to fetch refill alerts:', response.status);
        setRefillAlerts([]);
      }
    } catch (error) {
      console.error('Error fetching refill alerts:', error);
      setRefillAlerts([]);
    }
  };

  const handleAddReminder = () => {
    setEditingReminder(null);
    setShowAddModal(true);
  };

  const handleEditReminder = (reminder) => {
    setEditingReminder(reminder);
    setShowAddModal(true);
  };

  const handleDeleteReminder = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reminder?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
      const response = await fetch(`${baseUrl}/api/reminders/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        fetchReminders();
        fetchRefillAlerts();
      }
    } catch (error) {
      console.error('Error deleting reminder:', error);
      alert('Failed to delete reminder');
    }
  };

  const handleMarkAsTaken = async (reminderId, scheduledTime) => {
    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
      
      // Convert time string (HH:MM) to full Date object
      const [hours, minutes] = scheduledTime.split(':');
      const scheduledDateTime = new Date();
      scheduledDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      const response = await fetch(`${baseUrl}/api/reminders/${reminderId}/taken`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          scheduledTime: scheduledDateTime.toISOString(),
          status: 'taken',
          takenAt: new Date().toISOString()
        })
      });

      if (response.ok) {
        fetchReminders();
        alert('✓ Marked as taken!');
      } else {
        const errorData = await response.json();
        alert('Error: ' + (errorData.message || 'Failed to mark as taken'));
      }
    } catch (error) {
      console.error('Error marking as taken:', error);
      alert('Failed to mark as taken');
    }
  };

  const handleModalClose = () => {
    setShowAddModal(false);
    setEditingReminder(null);
    fetchReminders();
    fetchRefillAlerts();
  };

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getTodaySchedule = (reminder) => {
    const today = new Date().getDay();
    if (!reminder.daysOfWeek.includes(today)) {
      return null;
    }
    return reminder.todaySchedule || reminder.timeSlots || [];
  };

  const isTimePassed = (time) => {
    const now = new Date();
    const [hours, minutes] = time.split(':');
    const scheduleTime = new Date();
    scheduleTime.setHours(parseInt(hours), parseInt(minutes), 0);
    return now > scheduleTime;
  };

  const wasTakenAt = (reminder, scheduledTime) => {
    const today = new Date().toDateString();
    return reminder.takenHistory?.some(record => 
      new Date(record.scheduledTime).toDateString() === today &&
      record.scheduledTime.includes(scheduledTime) &&
      record.status === 'taken'
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <div className="text-xl font-bold text-gray-800">Loading reminders...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6 relative overflow-hidden">
      {/* decorative blobs */}
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 -right-24 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-blob animation-delay-2000"></div>
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="mb-8 animate-fade-in-down">
          <button
            onClick={() => navigate('/patient/dashboard')}
            className="group flex items-center text-blue-600 hover:text-blue-700 mb-4 transition-all duration-300"
          >
            <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          <div className="backdrop-blur-lg bg-white/90 rounded-3xl shadow-2xl p-6 border border-white/20 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">Medicine Reminders</h1>
              <p className="text-gray-600 font-medium">Set and manage medicine reminders</p>
            </div>
            <button
              onClick={handleAddReminder}
              className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-full font-bold shadow-2xl"
            >
              <FiPlus /> Add Reminder
            </button>
          </div>
        </div>

      {/* Push Notification Banner */}
      {!pushEnabled && notificationPermission !== 'denied' && (
        <div className="backdrop-blur-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-2xl mb-6 shadow-2xl flex items-center gap-4">
          <FiBell className="text-3xl flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold">Enable Push Notifications</h3>
            <p className="text-sm opacity-90">Get reminders even when the app is closed</p>
          </div>
          <button onClick={requestNotificationPermission} className="bg-white text-indigo-600 px-4 py-2 rounded-md font-semibold shadow">Enable</button>
        </div>
      )}

      {notificationPermission === 'denied' && (
        <div className="backdrop-blur-lg bg-gradient-to-r from-pink-400 to-orange-400 text-white p-4 rounded-xl mb-6 shadow-lg flex items-center gap-4">
          <FiAlertCircle className="text-3xl flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold">Notifications Blocked</h3>
            <p className="text-sm opacity-90">Please enable notifications in your browser settings</p>
          </div>
        </div>
      )}

      {/* Refill Alerts */}
      {refillAlerts.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><FiAlertCircle /> Refill Alerts</h2>
          <div className="grid gap-4">
            {refillAlerts.map(reminder => (
              <div key={reminder._id} className="flex items-center justify-between rounded-2xl p-4 shadow-lg" style={{background: 'linear-gradient(90deg,#f9e7f0,#efe7ff)'}}>
                <div>
                  <h3 className="font-semibold text-gray-800">{reminder.medicineName}</h3>
                  <p className="text-sm text-pink-600">Refill needed by {new Date(reminder.refillDate).toLocaleDateString()}</p>
                </div>
                <button className="bg-white text-pink-600 px-4 py-2 rounded-md shadow-sm font-semibold">Order Refill</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><FiClock /> Today's Schedule</h2>
        {reminders.length === 0 ? (
          <div className="bg-white/90 rounded-2xl p-8 shadow-lg border border-white/20 text-center">
            <p className="text-gray-600">No active reminders. Click "Add Reminder" to create one.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {reminders.map(reminder => {
              const todaySchedule = getTodaySchedule(reminder);
              return (
                <div key={reminder._id} className="relative bg-white rounded-3xl shadow-2xl p-6 border border-white/30 overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b from-blue-500 to-purple-500 rounded-tr-xl rounded-br-xl"></div>
                  <div className="flex items-start justify-between relative">
                    <div className="flex-1 pr-6">
                      <div className="flex items-center mb-4 gap-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-xl">
                          {reminder.medicineName?.charAt(0) || 'M'}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">{reminder.medicineName}</h3>
                          <p className="text-sm text-gray-600">{reminder.dosage}</p>
                          {reminder.mealTiming && <span className="inline-block mt-2 text-sm text-blue-700 bg-blue-100 px-3 py-1 rounded-full">{reminder.mealTiming}</span>}
                        </div>
                      </div>

                      {todaySchedule && todaySchedule.length > 0 ? (
                        <div>
                          <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><FiCalendar /> Today's Doses</h4>
                          <div className="grid gap-3">
                            {todaySchedule.map((slot, index) => {
                              const taken = wasTakenAt(reminder, slot.time);
                              const passed = isTimePassed(slot.time);
                              return (
                                <div key={index} className={`flex items-center justify-between bg-gray-50 p-4 rounded-lg ${passed ? 'opacity-60' : ''}`}>
                                  <div>
                                    <div className="text-sm font-semibold text-gray-800">{formatTime(slot.time)}</div>
                                    {slot.label && <div className="text-xs text-gray-500">{slot.label}</div>}
                                  </div>
                                  {!taken ? (
                                    <button onClick={() => handleMarkAsTaken(reminder._id, slot.time)} className="inline-flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-full shadow"> <FiCheck /> Mark as Taken</button>
                                  ) : (
                                    <span className="text-green-600 font-semibold">✓ Taken</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-600">No doses scheduled for today</div>
                      )}

                      {reminder.instructions && (
                        <div className="mt-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-md p-3 text-sm text-gray-700"> 
                          <strong className="text-yellow-700 mr-2">Instructions:</strong>
                          {reminder.instructions}
                        </div>
                      )}
                    </div>

                    <div className="ml-6 flex flex-col items-end gap-3">
                      <div className="text-sm text-gray-600 mb-2">{reminder.frequency.replace('-', ' ')}</div>
                      <div className="flex flex-col items-end gap-2">
                        <button onClick={() => handleEditReminder(reminder)} className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full font-semibold shadow-lg">Edit</button>
                        <button onClick={() => handleDeleteReminder(reminder._id)} className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full font-semibold shadow-lg">Delete</button>
                      </div>
                      <div className="text-xs text-gray-500 mt-2">{new Date(reminder.startDate).toLocaleDateString()} - {new Date(reminder.endDate).toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      </div>

      {showAddModal && (
        <AddReminderModal
          onClose={handleModalClose}
          editingReminder={editingReminder}
        />
      )}
    </div>
  );
};

export default MedicineReminders;
