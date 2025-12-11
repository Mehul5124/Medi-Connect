const Notification = require('../models/Notification');
const PushSubscription = require('../models/PushSubscription');
const webPush = require('web-push');

// Configure web-push with VAPID keys
const vapidKeys = {
  publicKey: process.env.VAPID_PUBLIC_KEY || 'BCAxKMD_FiWwu2V33scMEhFESFZbR7mMyuYA4xTWvYaQJUMJCq01Pz1wDMbns-6SNNTcozyguvJd9fDlmFKIpDI',
  privateKey: process.env.VAPID_PRIVATE_KEY || 'Sm7IFCiXwqGEMwhZmv9vtbpxeJf_9PNgxUGKiv7cZ8Y'
};

webPush.setVapidDetails(
  'mailto:' + (process.env.ADMIN_EMAIL || 'admin@mediconnect.com'),
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

// Create a new notification
exports.createNotification = async (recipientId, data) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      sender: data.sender,
      type: data.type,
      title: data.title,
      message: data.message,
      link: data.link,
      relatedId: data.relatedId,
      priority: data.priority || 'normal'
    });

    // Populate sender info
    await notification.populate('sender', 'firstName lastName role avatar');

    // Get Socket.io instance
    const io = require('../server').io;
    if (io) {
      // Emit real-time notification to recipient
      io.to(recipientId.toString()).emit('new-notification', notification);
    }

    // Send push notification to all devices
    await exports.sendPushNotification(recipientId, {
      title: data.title,
      body: data.message,
      icon: '/logo192.png',
      badge: '/logo192.png',
      data: {
        link: data.link,
        notificationId: notification._id
      }
    });

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

// Get all notifications for logged-in user
exports.getMyNotifications = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = { recipient: req.user._id };
    
    // Filter by read status if specified
    if (req.query.read !== undefined) {
      filter.isRead = req.query.read === 'true';
    }

    const notifications = await Notification.find(filter)
      .populate('sender', 'firstName lastName role avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Notification.countDocuments(filter);
    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    res.status(200).json({
      status: 'success',
      results: notifications.length,
      total,
      unreadCount,
      page,
      totalPages: Math.ceil(total / limit),
      data: notifications
    });
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching notifications'
    });
  }
};

// Get unread notification count
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    res.status(200).json({
      status: 'success',
      count
    });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching unread count'
    });
  }
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        status: 'error',
        message: 'Notification not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: notification
    });
  } catch (error) {
    console.error('Error marking as read:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating notification'
    });
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.status(200).json({
      status: 'success',
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Error marking all as read:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating notifications'
    });
  }
};

// Delete a notification
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user._id
    });

    if (!notification) {
      return res.status(404).json({
        status: 'error',
        message: 'Notification not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Notification deleted'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting notification'
    });
  }
};

// Subscribe to push notifications
exports.subscribe = async (req, res) => {
  try {
    const { subscription } = req.body;

    // Save or update subscription
    await PushSubscription.findOneAndUpdate(
      { user: req.user._id, endpoint: subscription.endpoint },
      {
        user: req.user._id,
        endpoint: subscription.endpoint,
        keys: subscription.keys,
        userAgent: req.headers['user-agent']
      },
      { upsert: true, new: true }
    );

    res.status(201).json({
      status: 'success',
      message: 'Subscribed to push notifications'
    });
  } catch (error) {
    console.error('Error subscribing:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error subscribing to notifications'
    });
  }
};

// Unsubscribe from push notifications
exports.unsubscribe = async (req, res) => {
  try {
    const { endpoint } = req.body;

    await PushSubscription.findOneAndDelete({
      user: req.user._id,
      endpoint
    });

    res.status(200).json({
      status: 'success',
      message: 'Unsubscribed from push notifications'
    });
  } catch (error) {
    console.error('Error unsubscribing:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error unsubscribing'
    });
  }
};

// Send push notification to user's devices
exports.sendPushNotification = async (userId, payload) => {
  try {
    const subscriptions = await PushSubscription.find({ user: userId });

    const notificationPayload = JSON.stringify(payload);

    const sendPromises = subscriptions.map(async (sub) => {
      try {
        await webPush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys
          },
          notificationPayload
        );
      } catch (error) {
        if (error.statusCode === 410) {
          // Subscription expired, delete it
          await PushSubscription.findByIdAndDelete(sub._id);
        }
        console.error('Error sending push to subscription:', error);
      }
    });

    await Promise.all(sendPromises);
  } catch (error) {
    console.error('Error sending push notifications:', error);
  }
};

// Get VAPID public key
exports.getVapidPublicKey = async (req, res) => {
  res.status(200).json({
    status: 'success',
    publicKey: vapidKeys.publicKey
  });
};
