import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'
import appConfig from '@/configs/app.config'
import type { User } from '@/@types/auth'

/* =========================================================
   Types – Backend driven (NestJS friendly)
========================================================= */

export type LoginPayload = {
    email: string
    password: string
}

export type LoginResponse = {
    step: 'OTP_REQUIRED'
    tempToken: string
}

export type VerifyOtpPayload = {
    otp: string
}

export type VerifyOtpResponse = {
    accessToken: string
    user: User
}

export type ForgotPasswordPayload = {
    email: string
}

export type ResetPasswordPayload = {
    token: string
    password: string
}

/* =========================================================
   Client Meta (IP + Device)
   Backend (NestJS) can validate / override
========================================================= */

const getClientMeta = () => ({
    ip: window.location.hostname,
    userAgent: navigator.userAgent,
})

/* =========================================================
   MOCK DATA (DEV ONLY – SAFE)
========================================================= */

const mockUser: User = {
    userId: '1',
    email: 'admin-01@Investation Team.com',
    authority: ['USER', 'ADMIN'],
}

/* =========================================================
   AUTH APIs
========================================================= */

/**
 * STEP 1: Email + Password
 */
export const apiLogin = async (
    data: LoginPayload,
): Promise<LoginResponse> => {
    if (appConfig.enableMock) {
        await new Promise((r) => setTimeout(r, 500))
        return {
            step: 'OTP_REQUIRED',
            tempToken: 'mock-temp-token',
        }
    }

    return ApiService.fetchDataWithAxios<LoginResponse>({
        url: endpointConfig.signIn,
        method: 'post',
        data: {
            ...data,
            meta: getClientMeta(),
        },
    })
}

/**
 * STEP 2: OTP Verification
 */
export const apiVerifyOtp = async (
    data: VerifyOtpPayload,
    tempToken: string,
): Promise<VerifyOtpResponse> => {
    if (appConfig.enableMock) {
        await new Promise((r) => setTimeout(r, 500))

        if (data.otp !== '123456') {
            throw new Error('Invalid OTP')
        }

        return {
            accessToken: 'mock-access-token',
            user: mockUser,
        }
    }

    return ApiService.fetchDataWithAxios<VerifyOtpResponse>({
        url: endpointConfig.verifyOtp,
        method: 'post',
        data: {
            ...data,
            meta: getClientMeta(),
        },
        headers: {
            Authorization: `Bearer ${tempToken}`,
        },
    })
}

/**
 * Restore session (page refresh)
 */
export const apiMe = async (): Promise<User> => {
    if (appConfig.enableMock) {
        await new Promise((r) => setTimeout(r, 300))
        return mockUser
    }

    return ApiService.fetchDataWithAxios<User>({
        url: endpointConfig.me,
        method: 'get',
    })
}

/**
 * Logout
 */
export const apiLogout = async (): Promise<void> => {
    if (appConfig.enableMock) return

    return ApiService.fetchDataWithAxios({
        url: endpointConfig.signOut,
        method: 'post',
    })
}

/* =========================================================
   PASSWORD RECOVERY (Nest will handle later)
   UI-safe placeholders (NO Firebase)
========================================================= */

/**
 * Forgot Password
 */
export const apiForgotPassword = async <T = boolean>(
    data: ForgotPasswordPayload,
): Promise<T> => {
    if (appConfig.enableMock) {
        await new Promise((r) => setTimeout(r, 400))
        return true as T
    }

    return ApiService.fetchDataWithAxios<T>({
        url: endpointConfig.forgotPassword,
        method: 'post',
        data,
    })
}

/**
 * Reset Password
 */
export const apiResetPassword = async <T = boolean>(
    data: ResetPasswordPayload,
): Promise<T> => {
    if (appConfig.enableMock) {
        await new Promise((r) => setTimeout(r, 400))
        return true as T
    }

    return ApiService.fetchDataWithAxios<T>({
        url: endpointConfig.resetPassword,
        method: 'post',
        data,
    })
}
