import ApiService from './ApiService'

const VAPID_PUBLIC_KEY = 'BAF-rU8Oi1X-Fne_XiDEWF2W3NNdA59TiHYGwmmx6xUizCsA-tAZnuksqxuegbt5qlpQdKDdMoRfysvSIMbzdcA'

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

export async function registerPushNotification() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.warn('Push notifications not supported')
        return
    }

    try {
        const registration = await navigator.serviceWorker.ready

        // Request permission
        const permission = await window.Notification.requestPermission()
        if (permission !== 'granted') {
            console.warn('Notification permission denied')
            return
        }

        // Subscribe
        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        })

        // Send to backend
        const subData = JSON.parse(JSON.stringify(subscription))
        await ApiService.fetchDataWithAxios({
            url: '/notifications/subscribe',
            method: 'post',
            data: subData,
        })

        console.log('✅ Push notification registered')
    } catch (error) {
        console.error('Failed to register push:', error)
    }
}

export async function unregisterPushNotification() {
    if (!('serviceWorker' in navigator)) return

    try {
        const registration = await navigator.serviceWorker.ready
        const subscription = await registration.pushManager.getSubscription()

        if (subscription) {
            await subscription.unsubscribe()
            await ApiService.fetchDataWithAxios({
                url: '/notifications/unsubscribe',
                method: 'delete',
                data: { endpoint: subscription.endpoint },
            })
            console.log('❌ Push notification unregistered')
        }
    } catch (error) {
        console.error('Failed to unregister push:', error)
    }
}
