import ApiService from './ApiService'

const VAPID_PUBLIC_KEY = 'BKu04IP6Ajd5o1WfuVYdkyMpFmg2_L8WXQIYrjbg6E2uZ0uF_OlJKpVaDxPBzaLKCP0uBnFLA-c__ezh6yxHJyU'

/**
 * Converts a base64 string to a Uint8Array for VAPID key
 */
function urlBase64ToUint8Array(base64String: string) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')

    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
}

/**
 * Registers the current browser for push notifications
 */
export async function registerPushNotification() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.warn('Push notifications are not supported by this browser')
        return
    }

    try {
        // Wait for the service worker to be ready
        // We use a timeout to prevent hanging on some browsers
        const registration = await Promise.race([
            navigator.serviceWorker.ready,
            new Promise((_, reject) => setTimeout(() => reject(new Error('Service Worker ready timeout')), 10000))
        ]) as ServiceWorkerRegistration

        // Request or check notification permission
        let permission = window.Notification.permission
        if (permission === 'default') {
            permission = await window.Notification.requestPermission()
        }

        if (permission !== 'granted') {
            console.warn(`Push notification permission: ${permission}`)
            return
        }

        // Get existing subscription
        let subscription = await registration.pushManager.getSubscription()

        // If no subscription, or if it has expired, create a new one
        if (!subscription) {
            console.log('Creating new push subscription...')
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
            })
        }

        // Send the subscription to the backend
        // Use toJSON() to ensure standard fields are extracted (endpoint, keys)
        const subData = subscription.toJSON()

        await ApiService.fetchDataWithAxios({
            url: '/notifications/subscribe',
            method: 'post',
            data: subData,
        })

        console.log('✅ Push notification registered successfully')
    } catch (error) {
        // Detailed error logging to help debug specific browser issues
        console.error('❌ Failed to register push notification:', error)

        if (error instanceof Error) {
            if (error.name === 'NotAllowedError') {
                console.warn('User denied notification permissions')
            } else if (error.name === 'InvalidCharacterError') {
                console.error('VAPID key format error')
            }
        }
    }
}

/**
 * Unregisters push notifications for the current browser
 */
export async function unregisterPushNotification() {
    if (!('serviceWorker' in navigator)) return

    try {
        const registration = await navigator.serviceWorker.ready
        const subscription = await registration.pushManager.getSubscription()

        if (subscription) {
            // Unsubscribe on the browser
            await subscription.unsubscribe()

            // Remove from the backend
            await ApiService.fetchDataWithAxios({
                url: '/notifications/unsubscribe',
                method: 'delete',
                data: { endpoint: subscription.endpoint },
            })
            console.log('❌ Push notification unregistered successfully')
        }
    } catch (error) {
        console.error('Failed to unregister push notification:', error)
    }
}
