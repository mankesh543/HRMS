/**
 * 🔐 PERSISTENT SESSION MANAGER
 * 
 * This module provides a robust authentication solution that works in:
 * - Normal browsing mode (cookies + localStorage backup)
 * - Incognito/Private mode (in-memory + header fallback)
 * - Cross-origin production (Vercel + Render/Railway/AWS)
 * - After browser restart (localStorage persistence)
 * 
 * KEY FEATURES:
 * 1. Primary: localStorage for persistent session across browser restarts
 * 2. Fallback: in-memory for incognito/private mode
 * 3. Always sends X-Session-Id header (backend supports hybrid auth)
 * 4. Backend validates session on every request (server is source of truth)
 * 
 * SECURITY:
 * - SessionId is an opaque identifier (not a JWT with user data)
 * - All session validation happens server-side
 * - Backend can invalidate sessions at any time
 * - HTTPS protects transport
 */

const SESSION_STORAGE_KEY = '__hrms_session_id__';

// In-memory fallback for incognito mode where localStorage may be blocked
let inMemorySessionId: string | null = null;

/**
 * Check if localStorage is available
 */
const isLocalStorageAvailable = (): boolean => {
    try {
        const testKey = '__storage_test__';
        localStorage.setItem(testKey, 'test');
        localStorage.removeItem(testKey);
        return true;
    } catch {
        return false;
    }
};

/**
 * Initialize session manager
 * Called once when app loads
 */
export const initSessionManager = (): void => {
    // Try to restore session from localStorage (browser restart scenario)
    if (isLocalStorageAvailable()) {
        try {
            const storedSession = localStorage.getItem(SESSION_STORAGE_KEY);
            if (storedSession) {
                inMemorySessionId = storedSession;
            }
        } catch {
            // Ignore errors - will use in-memory only
        }
    }
};

/**
 * Store session ID persistently
 * Called after successful login
 */
export const setSessionId = (sessionId: string | null): void => {
    inMemorySessionId = sessionId;
    
    if (isLocalStorageAvailable()) {
        try {
            if (sessionId) {
                localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
            } else {
                localStorage.removeItem(SESSION_STORAGE_KEY);
            }
        } catch {
            // Ignore storage errors - will rely on in-memory
        }
    }
};

/**
 * Get session ID
 * Returns null if not logged in
 */
export const getSessionId = (): string | null => {
    // First check in-memory (fastest)
    if (inMemorySessionId) {
        return inMemorySessionId;
    }
    
    // Fallback to localStorage (for browser restart recovery)
    if (isLocalStorageAvailable()) {
        try {
            const stored = localStorage.getItem(SESSION_STORAGE_KEY);
            if (stored) {
                inMemorySessionId = stored; // Cache in memory
                return stored;
            }
        } catch {
            // Ignore
        }
    }
    
    return null;
};

/**
 * Clear session completely
 * Called on logout
 */
export const clearSession = (): void => {
    inMemorySessionId = null;
    
    if (isLocalStorageAvailable()) {
        try {
            localStorage.removeItem(SESSION_STORAGE_KEY);
        } catch {
            // Ignore
        }
    }
};

/**
 * Check if we have an active session
 */
export const hasSession = (): boolean => {
    return getSessionId() !== null;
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

        return result;
    } catch {
        cookieTestResult = false;
        return false;
    }
};

/**
 * Get session header for API requests
 * Always include the header for reliable cross-origin/incognito support
 */
export const getSessionHeader = (): { 'X-Session-Id'?: string } => {
    const sessionId = getSessionId();
    if (sessionId) {
        return { 'X-Session-Id': sessionId };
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
