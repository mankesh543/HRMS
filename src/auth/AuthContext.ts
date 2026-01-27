import { createContext } from 'react'
import type { User } from '@/@types/auth'

/**
 * Auth steps for multi-factor authentication
 * LOGIN             -> email + password (login or registration)
 * OTP_REGISTRATION  -> OTP verification for registration
 * OTP_LOGIN         -> OTP verification for login
 * AUTHENTICATED     -> fully authenticated
 */
export type AuthStep = 'LOGIN' | 'OTP_REGISTRATION' | 'OTP_LOGIN' | 'AUTHENTICATED'

export type SignInPayload = {
    email: string
    password: string
}

export type SignUpPayload = {
    email: string
    password: string
    firstName: string
    lastName: string
    phoneNumber: string
    otpChannel: 'EMAIL' | 'SMS'
}

export type VerifyOtpPayload = {
    otp: string
}

export type AuthResponse = {
    success: boolean
    message?: string
}

export type AuthContextType = {
    authenticated: boolean
    authStep: AuthStep
    user: User | null
    currentEmail: string | null

    /**
     * Registration Step 1: Submit registration details
     * Backend sends OTP but does NOT create user yet
     */
    signUp: (payload: SignUpPayload) => Promise<AuthResponse>

    /**
     * Registration Step 2: Verify OTP
     * Creates user and saves trusted IP
     */
    verifyRegistrationOtp: (payload: VerifyOtpPayload) => Promise<AuthResponse>

    /**
     * Login Step 1: email + password
     * Backend validates credentials and sends login OTP
     */
    signIn: (payload: SignInPayload) => Promise<AuthResponse>

    /**
     * Login Step 2: OTP verification + IP validation
     * Backend checks OTP AND validates IP matches trusted IP
     */
    verifyLoginOtp: (payload: VerifyOtpPayload) => Promise<AuthResponse>

    /**
     * Logout user
     */
    signOut: () => void

    /**
     * Initialization state
     */
    loading: boolean
}

const defaultAsyncHandler = async (): Promise<AuthResponse> => {
    return {
        success: false,
        message: 'AuthProvider not initialized',
    }
}

const AuthContext = createContext<AuthContextType>({
    authenticated: false,
    authStep: 'LOGIN',
    user: null,
    currentEmail: null,
    loading: true,

    signUp: defaultAsyncHandler,
    verifyRegistrationOtp: defaultAsyncHandler,
    signIn: defaultAsyncHandler,
    verifyLoginOtp: defaultAsyncHandler,
    signOut: () => { },
})

export default AuthContext
