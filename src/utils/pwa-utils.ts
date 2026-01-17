
const DB_NAME = 'hrms-pwa-store';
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
