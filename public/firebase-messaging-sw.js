// Firebase Messaging Service Worker for background notifications
importScripts('https://www.gstatic.com/firebasejs/11.1.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.1.0/firebase-messaging-compat.js');

// Firebase configuration - will be injected at runtime
// For now, we'll use a placeholder that can be replaced
const firebaseConfig = {
    apiKey: self.FIREBASE_API_KEY || '',
    authDomain: self.FIREBASE_AUTH_DOMAIN || '',
    projectId: self.FIREBASE_PROJECT_ID || '',
    storageBucket: self.FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: self.FIREBASE_MESSAGING_SENDER_ID || '',
    appId: self.FIREBASE_APP_ID || '',
};

// Initialize Firebase only if configured
if (firebaseConfig.apiKey && firebaseConfig.projectId) {
    try {
        firebase.initializeApp(firebaseConfig);
        const messaging = firebase.messaging();

        // Handle background messages
        messaging.onBackgroundMessage((payload) => {
            console.log('[firebase-messaging-sw.js] Received background message ', payload);

            const notificationTitle = payload.notification?.title || 'New Notification';
            const notificationOptions = {
                body: payload.notification?.body || 'You have a new message',
                icon: '/pwa-192x192.png',
                badge: '/pwa-192x192.png',
                data: payload.data || {},
                vibrate: [100, 50, 100],
                tag: payload.data?.id || 'fcm-notification',
                renotify: true,
            };

            return self.registration.showNotification(notificationTitle, notificationOptions);
        });
    } catch (error) {
        console.error('[firebase-messaging-sw.js] Firebase initialization failed:', error);
    }
} else {
    console.warn('[firebase-messaging-sw.js] Firebase not configured');
}
