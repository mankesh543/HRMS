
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

// 🛡️ TOKEN SHIELD - Private Memory Storage
let protectedToken = null;

// Listen for secure token handover or clearing
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SET_TOKEN') {
        protectedToken = event.data.token;
        console.log('🛡️ Service Worker Shield: Token secured in private memory');
    }
    if (event.data && event.data.type === 'CLEAR_TOKEN') {
        protectedToken = null;
        console.log('🛡️ Service Worker Shield: Token cleared');
    }
});

// Precache
precacheAndRoute(self.__WB_MANIFEST)

// Google Fonts Cache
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



// Notification Click Handler
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const urlToOpen = event.notification.data?.url || '/';
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if (client.url === urlToOpen || client.url.includes(new URL(urlToOpen, self.location.origin).pathname)) {
                    if ('focus' in client) return client.focus();
                }
            }
            if (clients.openWindow) return clients.openWindow(urlToOpen);
        })
    );
});

// FETCH INTERCEPTOR
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // 1. Handle Share Target
    if (event.request.method === 'POST' && url.pathname === '/share-target-handler') {
        event.respondWith(
            (async () => {
                try {
                    const formData = await event.request.formData();
                    const files = formData.getAll('shared_files');
                    if (files && files.length > 0) {
                        await saveSharedFiles(files);
                    }
                    return Response.redirect('/workspace/tasks/create?action=shared&viewMode=TEAM_PENDING', 303);
                } catch (e) {
                    console.error('Share target failed', e);
                    return Response.redirect('/workspace/tasks/create', 303);
                }
            })()
        );
        return;
    }

    // 2. 🛡️ TOKEN SHIELD INTERCEPTOR
    // We ONLY intercept API calls if we have a protected token (InPrivate mode fallback)
    // AND we ensure we don't break SSE mapping or large streams
    if (protectedToken && url.pathname.includes('/api/v1/')) {

        // Strategy: Only add header if it's NOT already there
        if (!event.request.headers.has('Authorization')) {
            const modifiedHeaders = new Headers(event.request.headers);
            modifiedHeaders.set('Authorization', `Bearer ${protectedToken}`);

            try {
                // We create a new request but preserve EVERY possible metadata to avoid breaking SSE/CORS
                const modifiedRequest = new Request(event.request, {
                    headers: modifiedHeaders,
                    mode: event.request.mode === 'navigate' ? 'same-origin' : event.request.mode,
                    credentials: event.request.credentials,
                    // Note: 'body' cannot be set if original request is GET/HEAD
                    body: (event.request.method !== 'GET' && event.request.method !== 'HEAD') ? event.request.body : undefined
                });

                event.respondWith(fetch(modifiedRequest));
                return;
            } catch (err) {
                console.error('🛡️ Token Shield: Failed to modify request, falling back to original', err);
            }
        }
    }

    // Default: Browser handles the fetch normally
});
