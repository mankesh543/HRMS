import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'
import type { User } from '@/@types/auth'

/* =========================================================
   Types – Backend driven (NestJS + OTP + IP Validation)
========================================================= */

// Registration Step 1: Submit registration details
export type RegisterPayload = {
    email: string
    password: string
    firstName: string
    lastName: string
    phoneNumber: string
    otpChannel: 'EMAIL' | 'SMS'
}

export type RegisterResponse = {
    message: string
    email: string
}

// Registration Step 2: Verify OTP (creates user + saves trusted IP)
export type VerifyRegistrationOtpPayload = {
    email: string
    otp: string
}

export type VerifyRegistrationOtpResponse = {
    message: string
    userId: string
}

// Login Step 1: Submit credentials
export type LoginPayload = {
    email: string
    password: string
}

export type LoginResponse = {
    message: string
    email: string
    otpSkipped?: boolean
    accessToken?: string
    refreshToken?: string
    sessionId?: string
    user?: any
}

// Login Step 2: Verify login OTP + IP validation
export type VerifyLoginOtpPayload = {
    email: string
    otp: string
}

export type VerifyLoginOtpResponse = {
    accessToken?: string
    refreshToken?: string
    sessionId: string
    user: User
}

// Token refresh
export type RefreshTokenPayload = {
    refreshToken: string
}

export type RefreshTokenResponse = {
    accessToken: string
}

// Logout
export type LogoutPayload = {
    sessionId: string
}

export type ForgotPasswordPayload = {
    email: string
}

export type ResetPasswordPayload = {
    token: string
    password: string
}

export type ChangePasswordPayload = {
    oldPassword: string
    newPassword: string
}

export type SetPasswordPayload = {
    email: string
    token: string
    password: string
}

export type UpdateProfilePayload = {
    firstName?: string
    lastName?: string
    phone?: string
    avatar?: string
    address?: string
    city?: string
    postcode?: string
    country?: string
}

/* =========================================================
   AUTH APIs - REGISTRATION FLOW (2-STEP)
========================================================= */

/**
 * REGISTRATION STEP 1: Submit registration details
 * Backend sends OTP but does NOT create user yet
 */
export const apiRegister = async (
    data: RegisterPayload,
): Promise<RegisterResponse> => {
    return ApiService.fetchDataWithAxios<RegisterResponse>({
        url: endpointConfig.signUp,
        method: 'post',
        data,
    })
}

/**
 * REGISTRATION STEP 2: Verify OTP & Create User
 * This creates the user and saves the current IP as trusted IP
 */
export const apiVerifyRegistrationOtp = async (
    data: VerifyRegistrationOtpPayload,
): Promise<VerifyRegistrationOtpResponse> => {
    return ApiService.fetchDataWithAxios<VerifyRegistrationOtpResponse>({
        url: endpointConfig.verifyOtp,
        method: 'post',
        data,
    })
}

/* =========================================================
   AUTH APIs - LOGIN FLOW (2-STEP + IP VALIDATION)
========================================================= */

/**
 * LOGIN STEP 1: Submit email + password
 * Backend validates credentials and sends login OTP
 * IF OTP is disabled, backend returns tokens directly
 */
export const apiLogin = async (
    data: LoginPayload,
): Promise<LoginResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.signIn,
        method: 'post',
        data,
    })

    const payload = response.data || response

    // If OTP was skipped, backend returned user data directly (tokens are now in cookies)
    if (payload.otpSkipped && payload.user) {
        const role = payload.user.role === 'EMPLOYEE' ? 'USER' : payload.user.role
        return {
            ...payload,
            user: {
                userId: payload.user.id,
                email: payload.user.email,
                userName: `${payload.user.firstName || ''} ${payload.user.lastName || ''}`.trim(),
                authority: role ? [role] : [],
                avatar: payload.user.avatar,
                phone: payload.user.phone,
                address: payload.user.address,
                city: payload.user.city,
                postcode: payload.user.postcode,
                country: payload.user.country,
                firstName: payload.user.firstName,
                lastName: payload.user.lastName,
            },
        }
    }

    return payload
}

/**
 * LOGIN STEP 2: Verify login OTP + IP validation
 * Backend checks OTP AND validates that current IP matches trusted IP
 * Returns tokens and session only if IP matches
 */
export const apiVerifyLoginOtp = async (
    data: VerifyLoginOtpPayload,
): Promise<VerifyLoginOtpResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.verifyLogin,
        method: 'post',
        data,
    })

    const payload = response.data || response

    // Map backend response to frontend User type
    const role = payload.user.role === 'EMPLOYEE' ? 'USER' : payload.user.role
    return {
        ...payload,
        user: {
            userId: payload.user.id,
            email: payload.user.email,
            userName: `${payload.user.firstName || ''} ${payload.user.lastName || ''}`.trim(),
            authority: role ? [role] : [],
            avatar: payload.user.avatar,
        },
    }
}

/* =========================================================
   TOKEN & SESSION MANAGEMENT
========================================================= */

/**
 * Refresh access token using refresh token
 */
export const apiRefreshToken = async (
    data: RefreshTokenPayload,
): Promise<RefreshTokenResponse> => {
    return ApiService.fetchDataWithAxios<RefreshTokenResponse>({
        url: endpointConfig.refreshToken,
        method: 'post',
        data,
    })
}

/**
 * Get current user profile (restore session on refresh)
 */
export const apiMe = async (): Promise<{ user: User, sessionId: string }> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.me,
        method: 'get',
    })

    const payload = response.data || response
    const userData = payload.user || payload
    const sessionId = payload.sessionId

    // Map backend user to frontend User type
    const role = userData.role === 'EMPLOYEE' ? 'USER' : userData.role
    return {
        user: {
            userId: userData.id,
            email: userData.email,
            userName: `${userData.firstName || ''} ${userData.lastName || ''}`.trim(),
            authority: role ? [role] : [],
            avatar: userData.avatar,
            phone: userData.phone,
            address: userData.address,
            city: userData.city,
            postcode: userData.postcode,
            country: userData.country,
            firstName: userData.firstName,
            lastName: userData.lastName,
        },
        sessionId
    }
}

/**
 * Logout - requires sessionId
 */
export const apiLogout = async (data: LogoutPayload): Promise<void> => {
    return ApiService.fetchDataWithAxios({
        url: endpointConfig.signOut,
        method: 'post',
        data,
    })
}

/* =========================================================
   PASSWORD RECOVERY
========================================================= */

/**
 * Forgot Password
 */
export const apiForgotPassword = async <T = boolean>(
    data: ForgotPasswordPayload,
): Promise<T> => {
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
    return ApiService.fetchDataWithAxios<T>({
        url: endpointConfig.resetPassword,
        method: 'post',
        data,
    })
}

/**
 * Set Password (via invitation)
 */
export const apiSetPassword = async <T = boolean>(
    data: SetPasswordPayload,
): Promise<T> => {
    return ApiService.fetchDataWithAxios<T>({
        url: endpointConfig.setPassword,
        method: 'post',
        data,
    })
}

/**
 * Change Password
 */
export const apiChangePassword = async <T = any>(
    data: ChangePasswordPayload,
): Promise<T> => {
    return ApiService.fetchDataWithAxios<T>({
        url: endpointConfig.changePassword,
        method: 'patch',
        data,
    })
}

/**
 * Update Profile
 */
export const apiUpdateProfile = async (
    data: UpdateProfilePayload,
): Promise<any> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.me, // '/auth/profile'
        method: 'patch',
        data,
    })

    const payload = response.data || response
    if (payload.user) {
        const userData = payload.user
        const role = userData.role === 'EMPLOYEE' ? 'USER' : userData.role
        payload.user = {
            ...userData,
            userId: userData.id,
            authority: role ? [role] : [],
            userName: `${userData.firstName || ''} ${userData.lastName || ''}`.trim(),
        }
    }
    return payload
}
