/* eslint-disable no-restricted-globals */

// Service Worker for Medi Connect PWA
// Handles push notifications, caching, and offline functionality

const SW_VERSION = 'v2.0';
const CACHE_NAME = 'mediconnect-v1';

console.log('🚀 Service Worker loading - Version:', SW_VERSION);
const urlsToCache = [
  '/',
  '/static/css/main.css',
  '/static/js/main.js',
  '/logo192.png',
  '/logo512.png',
  '/manifest.json'
];

// Install Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('✅ Cache opened');
        return cache.addAll(urlsToCache);
      })
  );
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch Strategy: Network First, fallback to Cache
self.addEventListener('fetch', (event) => {
  // Only cache GET requests
  if (event.request.method !== 'GET') {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Clone the response
        const responseToCache = response.clone();
        
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        
        return response;
      })
      .catch(() => {
        return caches.match(event.request);
      })
  );
});

// Push Notification Handler
self.addEventListener('push', (event) => {
  console.log('�🔔🔔 PUSH EVENT TRIGGERED!!! Version:', SW_VERSION);
  console.log('📩 Push notification received', event);
  console.log('📊 Event data exists?', !!event.data);
  
  try {
    const data = event.data ? event.data.json() : {};
    console.log('📦 Notification data:', data);
    
    const title = data.title || 'Medi Connect';
  
  // Customize options based on notification type
  let actions = [];
  let requireInteraction = data.priority === 'urgent' || data.priority === 'high';
  
  if (data.type === 'medicine-reminder') {
    // Medicine reminder specific actions
    actions = [
      {
        action: 'mark-taken',
        title: '✓ Mark as Taken',
        icon: '/logo192.png'
      },
      {
        action: 'snooze',
        title: '⏰ Snooze 10 min',
        icon: '/logo192.png'
      },
      {
        action: 'view',
        title: '👁️ View Details',
        icon: '/logo192.png'
      }
    ];
    requireInteraction = true; // Medicine reminders should stay until user acts
  } else {
    // Default actions
    actions = [
      {
        action: 'open',
        title: 'View'
      },
      {
        action: 'close',
        title: 'Close'
      }
    ];
  }
  
  const options = {
    body: data.body || 'You have a new notification',
    icon: data.icon || '/manifest.json', // Use manifest.json as fallback
    badge: data.badge || '/manifest.json',
    image: data.image,
    data: data.data || {},
    actions: actions,
    tag: data.tag || 'mediconnect-notification',
    requireInteraction: requireInteraction,
    vibrate: [200, 100, 200],
    timestamp: Date.now()
  };
  
  event.waitUntil(
    self.registration.showNotification(title, options)
      .then(() => {
        console.log('✅ Notification displayed successfully');
      })
      .catch((error) => {
        console.error('❌ Error displaying notification:', error);
      })
  );
  } catch (error) {
    console.error('❌ Error in push event handler:', error);
  }
});

// Notification Click Handler
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Notification clicked:', event.action);
  
  event.notification.close();
  
  const data = event.notification.data || {};
  
  // Handle medicine reminder actions
  if (event.action === 'mark-taken') {
    event.waitUntil(
      fetch('/api/reminders/' + data.reminderId + '/taken', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + (data.token || localStorage.getItem('token') || '')
        },
        body: JSON.stringify({
          scheduledTime: data.scheduledTime,
          status: 'taken',
          takenAt: new Date()
        })
      })
        .then(response => {
          if (response.ok) {
            return self.registration.showNotification('✓ Success', {
              body: 'Medicine marked as taken',
              icon: '/logo192.png',
              tag: 'medicine-taken-success',
              requireInteraction: false
            });
          } else {
            throw new Error('Failed to mark as taken');
          }
        })
        .catch(err => {
          console.error('Error marking as taken:', err);
          return self.registration.showNotification('❌ Error', {
            body: 'Could not mark medicine as taken. Please open the app.',
            icon: '/logo192.png',
            tag: 'medicine-taken-error'
          });
        })
    );
    return;
  }
  
  if (event.action === 'snooze') {
    event.waitUntil(
      new Promise((resolve) => {
        setTimeout(() => {
          self.registration.showNotification(
            event.notification.title + ' (Reminder)', 
            {
              body: 'Snoozed reminder - Time to take your medicine!',
              icon: '/logo192.png',
              badge: '/logo192.png',
              vibrate: [200, 100, 200, 100, 200],
              tag: 'medicine-reminder-snooze',
              requireInteraction: true,
              data: data,
              actions: [
                {
                  action: 'mark-taken',
                  title: '✓ Mark as Taken',
                  icon: '/logo192.png'
                },
                {
                  action: 'view',
                  title: '👁️ View Details',
                  icon: '/logo192.png'
                }
              ]
            }
          );
          resolve();
        }, 10 * 60 * 1000); // 10 minutes
      })
    );
    return;
  }
  
  if (event.action === 'close') {
    return;
  }
  
  // Get the link from notification data
  const link = data.link || event.notification.data?.link || '/patient/medicine-reminders';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUnmatched: true })
      .then((clientList) => {
        // Check if there's already a window open
        for (const client of clientList) {
          if (client.url === self.location.origin + link && 'focus' in client) {
            return client.focus();
          }
        }
        
        // If no window is open, open a new one
        if (clients.openWindow) {
          return clients.openWindow(link);
        }
      })
  );
});

// Background Sync (for future use)
self.addEventListener('sync', (event) => {
  console.log('🔄 Background sync:', event.tag);
  
  if (event.tag === 'sync-notifications') {
    event.waitUntil(syncNotifications());
  }
});

// Helper function to sync notifications
async function syncNotifications() {
  try {
    // Fetch unread notifications
    const response = await fetch('/api/notifications/unread-count');
    const data = await response.json();
    
    // Update badge
    if ('setAppBadge' in navigator) {
      navigator.setAppBadge(data.count);
    }
  } catch (error) {
    console.error('Error syncing notifications:', error);
  }
}

// Message Handler (communication with main app)
self.addEventListener('message', (event) => {
  console.log('📨 Message from app:', event.data);
  
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => caches.delete(cacheName))
        );
      })
    );
  }
});

console.log('✅ Service Worker loaded');
