
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching'
import { registerRoute } from 'workbox-routing'
import { CacheFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { clientsClaim } from 'workbox-core'
import { saveSharedFiles } from './utils/pwa-utils'

// Force the SW to take control immediately
self.skipWaiting()
clientsClaim()

cleanupOutdatedCaches()

// Precache
precacheAndRoute(self.__WB_MANIFEST)

// Google Fonts Cache (from original vite config)
registerRoute(
    /^https:\/\/fonts\.googleapis\.com\/.*/i,
    new CacheFirst({
        cacheName: 'google-fonts-cache',
        plugins: [
            new ExpirationPlugin({
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
            }),
        ],
    })
)

registerRoute(
    /^https:\/\/fonts\.gstatic\.com\/.*/i,
    new CacheFirst({
        cacheName: 'gstatic-fonts-cache',
        plugins: [
            new ExpirationPlugin({
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
            }),
        ],
    })
)

// Push Notification Handler
self.addEventListener('push', (event) => {
    let data = {
        title: 'New Notification',
        body: 'You have a new message from Mission Task Manager',
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png'
    };

    if (event.data) {
        try {
            const json = event.data.json();
            data = { ...data, ...json };
        } catch (e) {
            data.body = event.data.text() || data.body;
        }
    }

    const options = {
        body: data.body,
        icon: data.icon || '/pwa-192x192.png',
        badge: data.badge || '/pwa-192x192.png',
        data: data.data || {},
        vibrate: [100, 50, 100],
        tag: data.tag || 'generic-notification',
        renotify: true, // Overwrite if same tag
        actions: [
            { action: 'open', title: 'View Task' }
        ]
    };

    // Ensure notification is shown even if permission check is weird in some browsers
    event.waitUntil(
        self.registration.showNotification(data.title, options)
            .catch(err => console.error('Error showing notification:', err))
    );
});

// Notification Click Handler
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const urlToOpen = event.notification.data?.url || '/';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            // If a window is already open, focus it
            for (const client of clientList) {
                if (client.url === urlToOpen || client.url.includes(new URL(urlToOpen, self.location.origin).pathname)) {
                    if ('focus' in client) {
                        return client.focus();
                    }
                }
            }
            // Otherwise open a new window
            if (clients.openWindow) {
                return clients.openWindow(urlToOpen);
            }
        })
    );
});

// Share Target Handler
// When a user shares a file to the PWA, this handles the POST request
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    if (event.request.method === 'POST' && url.pathname === '/share-target-handler') {
        event.respondWith(
            (async () => {
                try {
                    const formData = await event.request.formData();
                    const files = formData.getAll('shared_files'); // 'shared_files' matches manifest.json

                    if (files && files.length > 0) {
                        await saveSharedFiles(files);
                    }

                    return Response.redirect('/dashboards/task-board/tasks/team-pending?action=shared', 303);
                } catch (e) {
                    console.error('Share target failed', e);
                    return Response.redirect('/dashboards/task-board/tasks/team-pending', 303);
                }
            })()
        );
    }
});
