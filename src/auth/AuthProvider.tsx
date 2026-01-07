import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import AuthContext, {
    AuthStep,
    SignInPayload,
    VerifyOtpPayload,
    AuthResponse,
} from './AuthContext'
import appConfig from '@/configs/app.config'
import { useSessionUser, useToken } from '@/store/authStore'
import {
    apiLogin,
    apiVerifyOtp,
    apiLogout,
    apiMe,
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

    /* ---------- Local state ---------- */
    const [authStep, setAuthStep] = useState<AuthStep>('LOGIN')
    const [authenticated, setAuthenticated] = useState<boolean>(false)
    const [loading, setLoading] = useState<boolean>(true)
    const [tempToken, setTempToken] = useState<string | null>(null)
    const [user, setLocalUser] = useState<User | null>(null)

    /* ---------- Restore session on refresh ---------- */
    useEffect(() => {
        if (!token) {
            setLoading(false)
            return
        }

        apiMe()
            .then((res) => {
                if (!res.authority || res.authority.length === 0) {
                    throw new Error('No authority')
                }

                setAuthenticated(true)
                setAuthStep('AUTHENTICATED')
                setLocalUser(res)

                setUser(res)
                setSessionSignedIn(true) // ✅ CRITICAL
            })
            .catch(() => {
                handleSignOut()
            })
            .finally(() => setLoading(false))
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

    /* ---------- STEP 1: Email + Password ---------- */
    const signIn = async (
        payload: SignInPayload,
    ): Promise<AuthResponse> => {
        try {
            const resp = await apiLogin(payload)

            if (resp.step === 'OTP_REQUIRED') {
                setTempToken(resp.tempToken)
                setAuthStep('OTP')

                return {
                    success: true,
                    message: 'OTP required',
                }
            }

            return {
                success: false,
                message: 'Unexpected login response',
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

    /* ---------- STEP 2: OTP Verification ---------- */
    const verifyOtp = async (
        payload: VerifyOtpPayload,
    ): Promise<AuthResponse> => {
        if (!tempToken) {
            return {
                success: false,
                message: 'OTP session expired',
            }
        }

        try {
            const resp = await apiVerifyOtp(payload, tempToken)

            if (!resp.user?.authority || resp.user.authority.length === 0) {
                return {
                    success: false,
                    message: 'Access denied: No role assigned',
                }
            }

            setToken(resp.accessToken)
            setAuthenticated(true)
            setAuthStep('AUTHENTICATED')
            setTempToken(null)

            setLocalUser(resp.user)
            setUser(resp.user)
            setSessionSignedIn(true) // ✅ THIS FIXES ACCESS-DENIED

            redirectAfterLogin()

            return { success: true }
        } catch (error: any) {
            return {
                success: false,
                message:
                    error?.response?.data?.message ||
                    'Invalid OTP',
            }
        }
    }

    /* ---------- Logout ---------- */
    const handleSignOut = async () => {
        try {
            await apiLogout()
        } finally {
            clearToken()
            setSessionSignedIn(false)
            setAuthenticated(false)
            setAuthStep('LOGIN')
            setTempToken(null)
            setLocalUser(null)
            navigate('/')
        }
    }

    if (loading) {
        return null
    }

    return (
        <AuthContext.Provider
            value={{
                authenticated,
                authStep,
                user,
                signIn,
                verifyOtp,
                signOut: handleSignOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider
