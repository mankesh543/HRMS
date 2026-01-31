
const DB_NAME = 'Task Manager-pwa-store';
const STORE_NAME = 'shared-files';

export const initDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const saveSharedFiles = async (files: File[]) => {
    const db = await initDB();
    return new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);

        // Clear old files first to avoid buildup
        store.clear();

        let completed = 0;
        if (files.length === 0) {
            resolve();
            return;
        }

        files.forEach(file => {
            // We can't store File objects directly in some browsers/contexts correctly if not handled right,
            // but standard IDB supports Blobs/Files.
            // We'll store the file and metadata.
            const record = {
                file: file,
                name: file.name,
                type: file.type,
                lastModified: file.lastModified,
                timestamp: Date.now()
            };
            store.add(record);
            completed++;
            if (completed === files.length) {
                // Wait for transaction to complete
                tx.oncomplete = () => resolve();
            }
        });

        tx.onerror = () => reject(tx.error);
    });
};

export const getSharedFiles = async (): Promise<File[]> => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const request = store.getAll();

        request.onsuccess = () => {
            const records = request.result || [];
            // Map back to File objects if needed, though they are stored as such
            const files = records.map((r: any) => r.file);
            resolve(files);
        };
        request.onerror = () => reject(request.error);
    });
};

export const clearSharedFiles = async () => {
    const db = await initDB();
    return new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};

/**
 * Shows a browser notification using Service Worker for better PWA support
 */
export const showBrowserNotification = async (title: string, options: NotificationOptions = {}) => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
        console.warn('This browser does not support notifications');
        return;
    }

    // Ensure we have permission
    let permission = window.Notification.permission;
    if (permission === 'default') {
        permission = await window.Notification.requestPermission();
    }

    if (permission !== 'granted') {
        console.warn('Notification permission not granted:', permission);
        return;
    }

    const notificationOptions: any = {
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        timestamp: Date.now(),
        vibrate: [100, 50, 100],
        requireInteraction: true, // Ensuring it stays visible on Windows/Edge
        data: {
            url: window.location.href,
            ...options.data
        },
        ...options
    };

    // Try to use service worker registration for better PWA consistency
    if ('serviceWorker' in navigator) {
        try {
            // Use a timeout to prevent hanging if SW is not responding (e.g. InPrivate mode)
            const registration = await Promise.race([
                navigator.serviceWorker.ready,
                new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500))
            ]);

            if (registration && 'showNotification' in registration) {
                await registration.showNotification(title, notificationOptions);
                console.log('✅ Notification shown via ServiceWorker');
                return;
            }
        } catch (e) {
            console.warn('Service worker notification failed, falling back to window.Notification', e);
        }
    }

    // Fallback to standard window Notification (works better in some foreground/incognito scenarios)
    try {
        const n = new window.Notification(title, notificationOptions);
        n.onclick = () => {
            window.focus();
            n.close();
        };
        console.log('✅ Notification shown via Window Object');
    } catch (e) {
        console.error('Failed to show notification:', e);
    }
};
