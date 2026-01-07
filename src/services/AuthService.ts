import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'
import appConfig from '@/configs/app.config'
import type { User } from '@/@types/auth'

/* ---------- Types ---------- */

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

/* ---------- MOCK DATA ---------- */

const mockUser: User = {
    userId: '1',
    email: 'admin-01@ecme.com',
    authority: ['USER', 'ADMIN'],
}

/* ---------- APIs ---------- */

/**
 * STEP 1: Email + Password
 */
export const apiLogin = async (
    data: LoginPayload,
): Promise<LoginResponse> => {
    if (appConfig.enableMock) {
        // simulate API delay
        await new Promise((r) => setTimeout(r, 500))

        return {
            step: 'OTP_REQUIRED',
            tempToken: 'mock-temp-token',
        }
    }

    return ApiService.fetchDataWithAxios<LoginResponse>({
        url: endpointConfig.signIn,
        method: 'post',
        data,
    })
}

/**
 * STEP 2: OTP verification
 */
export const apiVerifyOtp = async (
    data: VerifyOtpPayload,
    tempToken: string,
): Promise<VerifyOtpResponse> => {
    if (appConfig.enableMock) {
        await new Promise((r) => setTimeout(r, 500))

        // simple mock validation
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
        data,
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
    if (appConfig.enableMock) {
        return
    }

    return ApiService.fetchDataWithAxios({
        url: endpointConfig.signOut,
        method: 'post',
    })
}
