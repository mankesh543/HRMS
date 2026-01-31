import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'
import { getPersistStorage } from '@/store/authStore'
import { TOKEN_NAME_IN_STORAGE, REFRESH_TOKEN_NAME_IN_STORAGE } from '@/constants/api.constant'
import type { User } from '@/@types/auth'

/**
 * 🛡️ Service Worker Token Shield - Handover Logic
 * Sends the token to the vault (SW memory) and clears it from JS thread
 */
const syncTokenToServiceWorker = (token: string | null) => {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
            type: token ? 'SET_TOKEN' : 'CLEAR_TOKEN',
            token: token
        });
        console.log(token ? '🛡️ Token handed over to Vault (SW)' : '🛡️ Vault cleared');
        return true;
    }
    return false;
};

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
    email: string
    otp: string
    newPassword: string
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
   HELPER FUNCTIONS
========================================================= */

/**
 * Map backend user data to frontend User type
 */
const mapBackendUserToFrontend = (backendUser: any): User => {
    const role = backendUser.role === 'EMPLOYEE' ? 'USER' : backendUser.role
    return {
        userId: backendUser.id,
        email: backendUser.email,
        userName: (`${backendUser.firstName || ''} ${backendUser.lastName || ''}`.trim() || backendUser.teamName || backendUser.email).trim(),
        authority: role ? [role] : [],
        avatar: backendUser.avatar,
        phone: backendUser.phone,
        address: backendUser.address,
        city: backendUser.city,
        postcode: backendUser.postcode,
        country: backendUser.country,
        firstName: backendUser.firstName,
        lastName: backendUser.lastName,
        permissions: backendUser.permissions || {},
        roleId: backendUser.roleId,
        roleName: backendUser.roleName,
        role: backendUser.role,
    }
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

    // 🛡️ ULTIMATE TOKEN SHIELD: Handover to Service Worker Private Vault
    if (payload.accessToken) {
        const swSynced = syncTokenToServiceWorker(payload.accessToken)

        if (swSynced) {
            console.log('🛡️ Protection level: ULTIMATE (Token in Service Worker Vault - Storage Clean)')
            // ❌ No localStorage saving here!
        } else {
            // Fallback only if SW is absolutely blocked by browser
            const storage = getPersistStorage()
            storage.setItem(TOKEN_NAME_IN_STORAGE, payload.accessToken)
            if (payload.refreshToken) {
                storage.setItem(REFRESH_TOKEN_NAME_IN_STORAGE, payload.refreshToken)
            }
            console.log('🍪 Fallback: Tokens stored in normal storage')
        }
    }

    // If OTP was skipped, backend returned user data directly
    if (payload.otpSkipped && payload.user) {
        return {
            ...payload,
            user: mapBackendUserToFrontend(payload.user),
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

    // 🛡️ ULTIMATE TOKEN SHIELD: Handover to Service Worker Private Vault
    if (payload.accessToken) {
        const swSynced = syncTokenToServiceWorker(payload.accessToken)

        if (swSynced) {
            console.log('🛡️ Protection level: ULTIMATE (Token in Service Worker Vault - Storage Clean)')
            // ❌ No localStorage saving here!
        } else {
            // Fallback only if SW is absolutely blocked by browser
            const storage = getPersistStorage()
            storage.setItem(TOKEN_NAME_IN_STORAGE, payload.accessToken)
            if (payload.refreshToken) {
                storage.setItem(REFRESH_TOKEN_NAME_IN_STORAGE, payload.refreshToken)
            }
        }
    }

    // Map backend response to frontend User type
    return {
        ...payload,
        user: mapBackendUserToFrontend(payload.user),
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
    return {
        user: mapBackendUserToFrontend(userData),
        sessionId
    }
}

/**
 * Logout - requires sessionId
 */
export const apiLogout = async (data: LogoutPayload): Promise<void> => {
    // 🛡️ TOKEN SHIELD: Clear vault on logout
    syncTokenToServiceWorker(null)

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
        payload.user = mapBackendUserToFrontend(payload.user)
    }
    return payload
}

/**
 * Refresh user permissions (fetch latest from backend)
 * Call this when admin changes role permissions
 */
export const apiRefreshPermissions = async (): Promise<User> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: '/auth/refresh-permissions',
        method: 'get',
    })

    const userData = response.data || response
    return mapBackendUserToFrontend(userData)
}
