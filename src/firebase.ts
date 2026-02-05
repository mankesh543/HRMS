import { initializeApp, FirebaseApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, Messaging } from 'firebase/messaging';

// Firebase configuration
// Replace these values with your actual Firebase project config
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

let app: FirebaseApp | null = null;
let messaging: Messaging | null = null;

// Initialize Firebase only if config is provided
const isFirebaseConfigured = () => {
    return firebaseConfig.apiKey && firebaseConfig.projectId;
};

if (isFirebaseConfigured()) {
    try {
        app = initializeApp(firebaseConfig);
        messaging = getMessaging(app);
        console.log('✅ Firebase initialized successfully');
    } catch (error) {
        console.warn('⚠️ Firebase initialization failed:', error);
    }
} else {
    console.warn('⚠️ Firebase not configured. Push notifications will not work.');
}

/**
 * Request notification permission and get FCM token
 */
export const requestNotificationPermission = async (): Promise<string | null> => {
    if (!messaging) {
        console.warn('Firebase messaging not initialized');
        return null;
    }

    try {
        const permission = await Notification.requestPermission();

        if (permission === 'granted') {
            console.log('✅ Notification permission granted');

            const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
            if (!vapidKey) {
                console.error('VITE_FIREBASE_VAPID_KEY not configured');
                return null;
            }

            const token = await getToken(messaging, { vapidKey });
            console.log('✅ FCM Token:', token);
            return token;
        } else {
            console.log('❌ Notification permission denied');
            return null;
        }
    } catch (error) {
        console.error('Error getting FCM token:', error);
        return null;
    }
};

/**
 * Listen for foreground messages
 */
export const onForegroundMessage = (callback: (payload: any) => void) => {
    if (!messaging) {
        console.warn('Firebase messaging not initialized');
        return () => { };
    }

    return onMessage(messaging, (payload) => {
        console.log('📬 Foreground message received:', payload);
        callback(payload);
    });
};

export { app, messaging };
