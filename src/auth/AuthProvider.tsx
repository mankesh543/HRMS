import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import AuthContext, {
    AuthStep,
    SignInPayload,
    SignUpPayload,
    VerifyOtpPayload,
    AuthResponse,
} from './AuthContext'
import appConfig from '@/configs/app.config'
import { useSessionUser, useToken } from '@/store/authStore'
import {
    apiRegister,
    apiVerifyRegistrationOtp,
    apiLogin,
    apiVerifyLoginOtp,
    apiLogout,
    apiMe,
    LogoutPayload,
} from '@/services/AuthService'
import { REDIRECT_URL_KEY } from '@/constants/app.constant'
import type { ReactNode } from 'react'
import type { User } from '@/@types/auth'

type AuthProviderProps = {
    children: ReactNode
}

function AuthProvider({ children }: AuthProviderProps) {
    const navigate = useNavigate()

    /* ---------- Zustand store ---------- */
    const { token, setToken, clearToken } = useToken()
    const setUser = useSessionUser((state) => state.setUser)
    const setSessionSignedIn = useSessionUser(
        (state) => state.setSessionSignedIn,
    )
    const sessionId = useSessionUser((state) => state.sessionId)
    const setSessionId = useSessionUser((state) => state.setSessionId)

    /* ---------- Local state ---------- */
    const [authStep, setAuthStep] = useState<AuthStep>(
        useSessionUser.getState().session.signedIn
            ? 'AUTHENTICATED'
            : 'LOGIN',
    )
    const [authenticated, setAuthenticated] = useState<boolean>(
        useSessionUser.getState().session.signedIn,
    )
    const [loading, setLoading] = useState<boolean>(true)
    const [currentEmail, setCurrentEmail] = useState<string | null>(null)
    const [user, setLocalUser] = useState<User | null>(
        useSessionUser.getState().user,
    )

    /* ---------- Restore session on refresh ---------- */
    useEffect(() => {
        const storedSignedIn = useSessionUser.getState().session.signedIn

        // Only attempt to restore session if user was previously signed in
        if (storedSignedIn) {
            apiMe()
                .then((res) => {
                    const { user: userData, sessionId: sid } = res

                    if (!userData.authority || userData.authority.length === 0) {
                        throw new Error('No authority')
                    }

                    setAuthenticated(true)
                    setAuthStep('AUTHENTICATED')
                    setLocalUser(userData)
                    setSessionId(sid)

                    setUser(userData)
                    setSessionSignedIn(true)
                })
                .catch(() => {
                    // Session expired or invalid
                    setSessionSignedIn(false)
                    setAuthenticated(false)
                    setAuthStep('LOGIN')
                })
                .finally(() => setLoading(false))
        } else {
            // No previous session, skip apiMe call
            setAuthenticated(false)
            setAuthStep('LOGIN')
            setLoading(false)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const redirectAfterLogin = () => {
        const search = window.location.search
        const params = new URLSearchParams(search)
        const redirectUrl = params.get(REDIRECT_URL_KEY)

        navigate(
            redirectUrl ? redirectUrl : appConfig.authenticatedEntryPath,
        )
    }

    /* ========================================================
       REGISTRATION FLOW (2-STEP)
    ======================================================== */

    /**
     * REGISTRATION STEP 1: Submit registration details
     * Backend sends OTP but does NOT create user yet
     */
    const signUp = async (
        payload: SignUpPayload,
    ): Promise<AuthResponse> => {
        try {
            const resp = await apiRegister(payload)

            setCurrentEmail(payload.email)
            setAuthStep('OTP_REGISTRATION')

            return {
                success: true,
                message: resp.message || 'OTP sent to your email/phone',
            }
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message || 'Unable to register'
            return {
                success: false,
                message: errorMessage,
            }
        }
    }

    /**
     * REGISTRATION STEP 2: Verify OTP
     * Creates user and saves trusted IP
     */
    const verifyRegistrationOtp = async (
        payload: VerifyOtpPayload,
    ): Promise<AuthResponse> => {
        if (!currentEmail) {
            return {
                success: false,
                message: 'Registration session expired',
            }
        }

        try {
            const resp = await apiVerifyRegistrationOtp({
                email: currentEmail,
                otp: payload.otp,
            })

            // Registration successful, redirect to login
            setAuthStep('LOGIN')
            setCurrentEmail(null)
            navigate('/sign-in')

            return {
                success: true,
                message: resp.message || 'Registration successful! Please login.',
            }
        } catch (error: any) {
            return {
                success: false,
                message:
                    error?.response?.data?.message ||
                    'Invalid OTP',
            }
        }
    }

    /* ========================================================
       LOGIN FLOW (2-STEP + IP VALIDATION)
    ======================================================== */

    /**
     * LOGIN STEP 1: Email + Password
     * Backend validates credentials and sends login OTP
     */
    const signIn = async (
        payload: SignInPayload,
    ): Promise<AuthResponse> => {
        try {
            // Auto-login for Mock mode (Bypass OTP screen & Fix Race Condition)
            if (appConfig.enableMock) {
                const resp = await apiVerifyLoginOtp({
                    email: payload.email,
                    otp: '000000',
                })

                if (resp.user?.authority && resp.user.authority.length > 0) {
                    setAuthenticated(true)
                    setAuthStep('AUTHENTICATED')
                    setLocalUser(resp.user)
                    setUser(resp.user)
                    setSessionSignedIn(true)

                    setTimeout(() => {
                        redirectAfterLogin()
                    }, 100)

                    return { success: true }
                }
            }

            const resp = await apiLogin(payload)

            // Handle direct login scenarios where OTP is bypassed
            // If backend returned tokens directly, complete the login process here
            if (resp.otpSkipped && resp.user) {
                if (resp.user.authority && resp.user.authority.length > 0) {
                    setSessionId(resp.sessionId || '')

                    setAuthenticated(true)
                    setAuthStep('AUTHENTICATED')
                    setLocalUser(resp.user)
                    setUser(resp.user)
                    setSessionSignedIn(true)

                    setTimeout(() => {
                        redirectAfterLogin()
                    }, 100)

                    return { success: true }
                } else {
                    return {
                        success: false,
                        message: 'Access denied: No role assigned',
                    }
                }
            }

            // Standard Flow: OTP sent
            setCurrentEmail(payload.email)
            setAuthStep('OTP_LOGIN')

            return {
                success: true,
                message: resp.message || 'OTP sent to your email/phone',
            }
        } catch (error: any) {
            return {
                success: false,
                message:
                    error?.response?.data?.message ||
                    'Unable to sign in',
            }
        }
    }

    /**
     * LOGIN STEP 2: OTP Verification + IP Validation
     * Backend checks OTP AND validates IP matches trusted IP
     */
    const verifyLoginOtp = async (
        payload: VerifyOtpPayload,
    ): Promise<AuthResponse> => {
        if (!currentEmail) {
            return {
                success: false,
                message: 'Login session expired',
            }
        }

        try {
            const resp = await apiVerifyLoginOtp({
                email: currentEmail,
                otp: payload.otp,
            })

            if (!resp.user?.authority || resp.user.authority.length === 0) {
                return {
                    success: false,
                    message: 'Access denied: No role assigned',
                }
            }

            // Store tokens and session (Tokens are in HTTP-only cookies)
            setSessionId(resp.sessionId)

            setAuthenticated(true)
            setAuthStep('AUTHENTICATED')
            setCurrentEmail(null)

            setLocalUser(resp.user)
            setUser(resp.user)
            setSessionSignedIn(true)

            redirectAfterLogin()

            return { success: true }
        } catch (error: any) {
            // Handle IP mismatch error specifically
            const errorMessage = error?.response?.data?.message || 'Invalid OTP'

            return {
                success: false,
                message: errorMessage,
            }
        }
    }

    /* ---------- Logout ---------- */
    const handleSignOut = async () => {
        try {
            if (sessionId) {
                const logoutPayload: LogoutPayload = { sessionId }
                await apiLogout(logoutPayload)
            }
        } finally {
            clearToken()
            setSessionId(null)
            setSessionSignedIn(false)
            setAuthenticated(false)
            setAuthStep('LOGIN')
            setCurrentEmail(null)
            setLocalUser(null)
            navigate('/')
        }
    }

    /**
     * NOTE: We NO LONGER return null when loading.
     * This allows the app to render the Login page (or Dashboard) immediately.
     * The apiMe check runs in the background to verify/restore the session.
     */

    return (
        <AuthContext.Provider
            value={{
                authenticated,
                authStep,
                user,
                currentEmail,
                signUp,
                verifyRegistrationOtp,
                signIn,
                verifyLoginOtp,
                signOut: handleSignOut,
                loading,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider
