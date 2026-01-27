import Cookies from 'js-cookie'

type StateStorage = {
    getItem: (name: string) => string | null | Promise<string | null>
    setItem: (name: string, value: string) => void | Promise<void>
    removeItem: (name: string) => void | Promise<void>
}

/**
 * 🍪 Cookie availability detection
 * Some browsers (Edge InPrivate, Safari Private) block cookies even for same-site
 * This function tests if cookies actually work
 */
let cookiesAvailable: boolean | null = null

const testCookieAvailability = (): boolean => {
    if (cookiesAvailable !== null) return cookiesAvailable

    try {
        const testKey = '__cookie_test__'
        Cookies.set(testKey, 'test', { expires: 1 })
        const result = Cookies.get(testKey) === 'test'
        Cookies.remove(testKey)
        cookiesAvailable = result

        if (!result) {
            console.warn('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
            console.warn('🍪 Cookies are blocked (InPrivate/Incognito mode)')
            console.warn('⚠️  SECURITY WARNING')
            console.warn('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
            console.warn('Using sessionStorage as fallback (less secure)')
            console.warn('Session will end when you close this tab')
            console.warn('Avoid accessing highly sensitive data in InPrivate mode')
            console.warn('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        }

        return result
    } catch {
        cookiesAvailable = false
        console.warn('🍪 Cookies are not available. Falling back to sessionStorage.')
        return false
    }
}

/**
 * 🔄 Smart storage that falls back to sessionStorage when cookies are blocked
 * 
 * Security Note:
 * - Normal mode: Uses cookies (httpOnly from backend) ✅ Secure
 * - InPrivate mode: Uses sessionStorage (clears on tab close) ⚠️ Less secure but better than localStorage
 */
const cookiesStorage: StateStorage = {
    getItem: (name: string) => {
        // If cookies are blocked, use sessionStorage (NOT localStorage for better security)
        if (!testCookieAvailability()) {
            return sessionStorage.getItem(name)
        }
        return Cookies.get(name) ?? null
    },
    setItem: (name: string, value: string, expires: number | Date = 1) => {
        // If cookies are blocked, use sessionStorage (clears on tab close)
        if (!testCookieAvailability()) {
            sessionStorage.setItem(name, value)
            return
        }
        Cookies.set(name, value, { expires })
    },
    removeItem: (name: string) => {
        // If cookies are blocked, use sessionStorage
        if (!testCookieAvailability()) {
            sessionStorage.removeItem(name)
            return
        }
        Cookies.remove(name)
    },
}

export default cookiesStorage
export { testCookieAvailability }
