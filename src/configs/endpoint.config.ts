export const apiPrefix = '/api'

const endpointConfig = {
    signIn: '/sign-in',
    signOut: '/sign-out',
    signUp: '/sign-up',
    forgotPassword: '/forgot-password',
    resetPassword: '/reset-password',

    // ✅ ADD THESE (for Nest auth + OTP)
    verifyOtp: '/verify-otp',
    me: '/me',
}

export default endpointConfig
