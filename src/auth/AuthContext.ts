import { createContext } from 'react'
import type { User } from '@/@types/auth'

/**
 * Auth steps for multi-factor authentication
 * LOGIN  -> email + password
 * OTP    -> otp verification
 * AUTH   -> fully authenticated
 */
export type AuthStep = 'LOGIN' | 'OTP' | 'AUTHENTICATED'

export type SignInPayload = {
    email: string
    password: string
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

    /**
     * Step 1: email + password
     * Backend decides if OTP is required
     */
    signIn: (payload: SignInPayload) => Promise<AuthResponse>

    /**
     * Step 2: OTP verification
     */
    verifyOtp: (payload: VerifyOtpPayload) => Promise<AuthResponse>

    /**
     * Logout user
     */
    signOut: () => void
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

    signIn: defaultAsyncHandler,
    verifyOtp: defaultAsyncHandler,
    signOut: () => {},
})

export default AuthContext
