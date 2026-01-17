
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

                    return Response.redirect('/dashboards/project/tasks/team-pending?action=shared', 303);
                } catch (e) {
                    console.error('Share target failed', e);
                    return Response.redirect('/dashboards/project/tasks/team-pending', 303);
                }
            })()
        );
    }
});
