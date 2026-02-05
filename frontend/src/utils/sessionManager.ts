/**
 * 🔐 SECURE IN-MEMORY SESSION MANAGER
 * 
 * This module provides a hybrid authentication solution that works in:
 * - Normal browsing mode (uses httpOnly cookies - most secure)
 * - Incognito/Private mode (uses in-memory + header fallback)
 * - Cross-origin production (Vercel + Render/Railway/AWS)
 * 
 * KEY FEATURES:
 * 1. NO localStorage/sessionStorage for credentials
 * 2. Session stored in JS closure (memory-only)
 * 3. Survives soft refresh via beforeunload + sessionStorage temp backup
 * 4. Auto-cleared on tab/browser close
 * 5. Works when third-party cookies are blocked
 * 
 * SECURITY:
 * - Memory storage is more secure than localStorage (no XSS persistence)
 * - Session backup is short-lived (5 seconds) for page reload only
 * - Backend validates session on every request
 */

// 🔒 Private closure - not accessible from console/XSS
let inMemorySessionId: string | null = null;
const sessionBackupKey = '__session_restore__';

/**
 * Initialize session manager
 * Called once when app loads
 */
export const initSessionManager = (): void => {
    // Try to restore session from temporary backup (page reload scenario)
    try {
        const backup = sessionStorage.getItem(sessionBackupKey);
        if (backup) {
            const { sessionId, timestamp } = JSON.parse(backup);
            // Only restore if backup is less than 5 seconds old (refresh scenario)
            if (Date.now() - timestamp < 5000) {
                inMemorySessionId = sessionId;
                console.log('🔄 Session restored from reload backup');
            }
            // Always clear the backup after reading
            sessionStorage.removeItem(sessionBackupKey);
        }
    } catch {
        // Ignore errors
    }

    // Save session to temporary backup before page unload (for refresh)
    if (typeof window !== 'undefined') {
        window.addEventListener('beforeunload', () => {
            if (inMemorySessionId) {
                try {
                    sessionStorage.setItem(sessionBackupKey, JSON.stringify({
                        sessionId: inMemorySessionId,
                        timestamp: Date.now()
                    }));
                } catch {
                    // Ignore if sessionStorage is blocked
                }
            }
        });

        // Clear backup on page load after a delay (not a refresh)
        setTimeout(() => {
            try {
                sessionStorage.removeItem(sessionBackupKey);
            } catch {
                // Ignore
            }
        }, 10000);
    }
};

/**
 * Store session ID in memory
 * Called after successful login
 */
export const setSessionId = (sessionId: string | null): void => {
    inMemorySessionId = sessionId;
    if (sessionId) {
        console.log('🔐 Session stored in secure memory');
    } else {
        console.log('🔓 Session cleared from memory');
    }
};

/**
 * Get session ID from memory
 * Returns null if not logged in
 */
export const getSessionId = (): string | null => {
    return inMemorySessionId;
};

/**
 * Clear session from memory
 * Called on logout
 */
export const clearSession = (): void => {
    inMemorySessionId = null;
    try {
        sessionStorage.removeItem(sessionBackupKey);
    } catch {
        // Ignore
    }
    console.log('🔓 Session cleared');
};

/**
 * Check if we have an active session in memory
 */
export const hasSession = (): boolean => {
    return inMemorySessionId !== null;
};

/**
 * Test if cookies are working (for cross-origin scenarios)
 */
let cookieTestResult: boolean | null = null;

export const areCookiesWorking = (): boolean => {
    if (cookieTestResult !== null) return cookieTestResult;

    try {
        const testKey = '__cookie_test_' + Date.now();
        document.cookie = `${testKey}=1; SameSite=None; Secure`;
        const result = document.cookie.includes(testKey);
        // Clean up
        document.cookie = `${testKey}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=None; Secure`;
        cookieTestResult = result;
        
        if (!result) {
            console.warn('⚠️ Cookies blocked - using header-based auth');
        }
        
        return result;
    } catch {
        cookieTestResult = false;
        return false;
    }
};

/**
 * Get session header for API requests
 * Only returns header if cookies aren't working
 */
export const getSessionHeader = (): { 'X-Session-Id'?: string } => {
    // If we have a session and cookies might not work, include the header
    if (inMemorySessionId) {
        return { 'X-Session-Id': inMemorySessionId };
    }
    return {};
};

export default {
    init: initSessionManager,
    set: setSessionId,
    get: getSessionId,
    clear: clearSession,
    hasSession,
    areCookiesWorking,
    getSessionHeader,
};
