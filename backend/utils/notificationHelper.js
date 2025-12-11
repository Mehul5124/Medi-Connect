const notificationController = require('../controllers/notificationController');

// Notification Templates
const NOTIFICATION_TEMPLATES = {
  // Appointment notifications
  appointment_request: (data) => ({
    type: 'appointment',
    title: '🏥 New Appointment Request',
    message: `${data.patientName} has requested an appointment for ${data.date}`,
    link: `/doctor/appointments`,
    priority: 'high',
    icon: '🏥'
  }),
  
  appointment_accepted: (data) => ({
    type: 'appointment',
    title: '✅ Appointment Confirmed',
    message: `Dr. ${data.doctorName} has confirmed your appointment for ${data.date}`,
    link: `/patient/appointments`,
    priority: 'high',
    icon: '✅'
  }),
  
  appointment_rejected: (data) => ({
    type: 'appointment',
    title: '❌ Appointment Declined',
    message: `Dr. ${data.doctorName} declined your appointment request. ${data.reason || ''}`,
    link: `/patient/appointments`,
    priority: 'high',
    icon: '❌'
  }),
  
  appointment_cancelled: (data) => ({
    type: 'appointment',
    title: '🚫 Appointment Cancelled',
    message: `${data.cancelledBy} cancelled the appointment scheduled for ${data.date}`,
    link: data.role === 'doctor' ? `/doctor/appointments` : `/patient/appointments`,
    priority: 'high',
    icon: '🚫'
  }),
  
  appointment_completed: (data) => ({
    type: 'appointment',
    title: '✅ Appointment Completed',
    message: `Your appointment with Dr. ${data.doctorName} has been completed`,
    link: `/patient/appointments`,
    priority: 'normal',
    icon: '✅'
  }),
  
  appointment_reminder: (data) => ({
    type: 'reminder',
    title: '⏰ Appointment Reminder',
    message: `Reminder: You have an appointment with ${data.doctorName} in ${data.time}`,
    link: `/patient/appointments`,
    priority: 'urgent',
    icon: '⏰'
  }),
  
  // Prescription notifications
  prescription_ready: (data) => ({
    type: 'prescription',
    title: '💊 New Prescription Available',
    message: `Dr. ${data.doctorName} has prescribed medications for you`,
    link: `/patient/prescriptions`,
    priority: 'high',
    icon: '💊'
  }),
  
  prescription_updated: (data) => ({
    type: 'prescription',
    title: '📝 Prescription Updated',
    message: `Your prescription has been updated by Dr. ${data.doctorName}`,
    link: `/patient/prescriptions`,
    priority: 'normal',
    icon: '📝'
  }),
  
  // Lab test notifications
  lab_test_ordered: (data) => ({
    type: 'lab-test',
    title: '🧪 Lab Test Ordered',
    message: `Dr. ${data.doctorName} has ordered ${data.testName} for you`,
    link: `/patient/lab-tests`,
    priority: 'normal',
    icon: '🧪'
  }),
  
  lab_result_ready: (data) => ({
    type: 'lab-test',
    title: '📊 Lab Results Ready',
    message: `Your ${data.testName} results are now available`,
    link: `/patient/lab-tests/${data.testId}`,
    priority: 'high',
    icon: '📊'
  }),
  
  // Lab result for doctor
  lab_result_doctor: (data) => ({
    type: 'lab-test',
    title: '📊 Lab Results Available',
    message: `Lab results for ${data.patientName} - ${data.testName}`,
    link: `/doctor/patient-record/${data.patientId}`,
    priority: 'normal',
    icon: '📊'
  }),
  
  // Message notifications
  message_received: (data) => ({
    type: 'message',
    title: '💬 New Message',
    message: `${data.senderName}: ${data.preview}`,
    link: `/chat/${data.chatId}`,
    priority: 'normal',
    icon: '💬'
  }),
  
  // Medical history notifications
  medical_history_updated: (data) => ({
    type: 'system',
    title: '📋 Medical History Updated',
    message: `${data.patientName} has updated their medical history`,
    link: `/doctor/patient-record/${data.patientId}`,
    priority: 'normal',
    icon: '📋'
  }),
  
  // Doctor note notifications
  doctor_note_added: (data) => ({
    type: 'system',
    title: '📝 Doctor Note Added',
    message: `Dr. ${data.doctorName} added a note to your medical record`,
    link: `/patient/medical-history`,
    priority: 'normal',
    icon: '📝'
  }),
  
  // Payment notifications
  payment_received: (data) => ({
    type: 'payment',
    title: '💰 Payment Received',
    message: `Payment of ₹${data.amount} received from ${data.patientName}`,
    link: `/doctor/payments`,
    priority: 'normal',
    icon: '💰'
  }),
  
  payment_due: (data) => ({
    type: 'payment',
    title: '💳 Payment Due',
    message: `Payment of ₹${data.amount} is due for your appointment`,
    link: `/patient/payments`,
    priority: 'high',
    icon: '💳'
  })
};

/**
 * Send notification to user
 * @param {String} recipientId - User ID to send notification to
 * @param {String} templateKey - Key from NOTIFICATION_TEMPLATES
 * @param {Object} data - Data to populate template
 * @param {String} senderId - Optional sender ID
 * @param {String} relatedId - Optional related entity ID
 */
async function sendNotification(recipientId, templateKey, data, senderId = null, relatedId = null) {
  try {
    const template = NOTIFICATION_TEMPLATES[templateKey];
    if (!template) {
      console.error(`Unknown notification template: ${templateKey}`);
      return null;
    }

    const notificationData = template(data);
    
    return await notificationController.createNotification(recipientId, {
      sender: senderId,
      type: notificationData.type,
      title: notificationData.title,
      message: notificationData.message,
      link: notificationData.link,
      relatedId: relatedId,
      priority: notificationData.priority
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    return null;
  }
}

module.exports = {
  sendNotification,
  NOTIFICATION_TEMPLATES
};
