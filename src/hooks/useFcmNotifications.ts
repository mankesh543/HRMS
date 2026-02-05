import { useEffect, useRef } from 'react';
import { requestNotificationPermission, onForegroundMessage } from '../firebase';
import AxiosBase from '@/services/axios/AxiosBase';

/**
 * Hook to manage FCM token registration and foreground message handling
 */
export const useFcmNotifications = () => {
    const hasRegistered = useRef(false);

    useEffect(() => {
        // Only register once per session
        if (hasRegistered.current) return;

        const registerFcmToken = async () => {
            try {
                const token = await requestNotificationPermission();

                if (token) {
                    // Send token to backend
                    // Note: AxiosBase handles /api/v1 prefix based on config
                    await AxiosBase.post('/notifications/fcm/register', { token });
                    hasRegistered.current = true;
                }
            } catch (error) {
                console.error('Failed to register FCM token:', error);
            }
        };

        // Register token
        registerFcmToken();

        // Listen for foreground messages
        const unsubscribe = onForegroundMessage((payload) => {

            // Show browser notification for foreground messages
            if (Notification.permission === 'granted') {
                new Notification(payload.notification?.title || 'New Notification', {
                    body: payload.notification?.body || '',
                    icon: '/pwa-192x192.png',
                    badge: '/pwa-192x192.png',
                    data: payload.data,
                });
            }
        });

        return () => {
            if (typeof unsubscribe === 'function') {
                unsubscribe();
            }
        };
    }, []);
};
