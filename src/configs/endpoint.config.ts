export const apiPrefix = '/api/v1'

const endpointConfig = {
    // Authentication endpoints
    signIn: '/auth/login',
    signOut: '/auth/logout',
    signUp: '/auth/register',
    verifyOtp: '/auth/verify-otp',
    verifyLogin: '/auth/verify-login',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    refreshToken: '/auth/refresh',
    me: '/auth/profile',

    // Client Group endpoints
    clientGroups: '/client-groups',
    clientGroupsActive: '/client-groups/active',
    clientGroupsBulkCreate: '/client-groups/bulk/create',
    clientGroupsBulkUpdate: '/client-groups/bulk/update',
    clientGroupsBulkDelete: '/client-groups/bulk/delete-records',
    clientGroupsUploadExcel: '/client-groups/upload/excel',
}

export default endpointConfig
