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
    setPassword: '/auth/set-password',
    refreshToken: '/auth/refresh',
    me: '/auth/me',
    changePassword: '/auth/change-password',
    setupStatus: '/auth/setup-status',
    setupAdmin: '/auth/setup-admin',

    // RBAC endpoints
    rbacPrefix: '/rbac',
    roles: '/rbac/roles',

    // Client Group endpoints
    clientGroups: '/client-groups',
    clientGroupsActive: '/client-groups/active',
    clientGroupsBulkCreate: '/client-groups/bulk/create',
    clientGroupsBulkUpdate: '/client-groups/bulk/update',
    clientGroupsBulkDelete: '/client-groups/bulk/delete-records',
    clientGroupsUploadExcel: '/client-groups/upload/excel',
    clientGroupsExportExcel: '/client-groups/export/excel',

    // Client Company endpoints
    clientCompanies: '/client-companies',
    clientCompaniesActive: '/client-companies/active',
    clientCompaniesBulkCreate: '/client-companies/bulk/create',
    clientCompaniesBulkUpdate: '/client-companies/bulk/update',
    clientCompaniesBulkDelete: '/client-companies/bulk/delete-records',
    clientCompaniesUploadExcel: '/client-companies/upload/excel',
    clientCompaniesExportExcel: '/client-companies/export/excel',

    // Client Location endpoints
    clientLocations: '/client-locations',
    clientLocationsActive: '/client-locations/active',
    clientLocationsBulkCreate: '/client-locations/bulk/create',
    clientLocationsBulkUpdate: '/client-locations/bulk/update',
    clientLocationsBulkDelete: '/client-locations/bulk/delete-records',
    clientLocationsUploadExcel: '/client-locations/upload/excel',
    clientLocationsExportExcel: '/client-locations/export/excel',

    // Sub Location endpoints
    subLocations: '/sub-locations',
    subLocationsActive: '/sub-locations/active',
    subLocationsBulkCreate: '/sub-locations/bulk/create',
    subLocationsBulkUpdate: '/sub-locations/bulk/update',
    subLocationsBulkDelete: '/sub-locations/bulk/delete-records',
    subLocationsUploadExcel: '/sub-locations/upload/excel',
    subLocationsExportExcel: '/sub-locations/export/excel',

    // Project endpoints
    projects: '/projects',
    projectsActive: '/projects/active',
    projectsBulkCreate: '/projects/bulk/create',
    projectsBulkUpdate: '/projects/bulk/update',
    projectsBulkDelete: '/projects/bulk/delete-records',
    projectsUploadExcel: '/projects/upload/excel',
    projectsExportExcel: '/projects/export/excel',

    // Team endpoints
    teams: '/teams',
    teamsActive: '/teams/active',
    teamsBulkCreate: '/teams/bulk/create',
    teamsBulkUpdate: '/teams/bulk/update',
    teamsBulkDelete: '/teams/bulk/delete-records',
    teamsUploadExcel: '/teams/upload/excel',
    teamsExportExcel: '/teams/export/excel',

    // Group endpoints
    groups: '/groups',
    groupsActive: '/groups/active',
    groupsMyGroups: '/groups/my-groups',
    groupsBulkCreate: '/groups/bulk/create',
    groupsBulkUpdate: '/groups/bulk/update',
    groupsBulkDelete: '/groups/bulk/delete-records',
    groupsUploadExcel: '/groups/upload/excel',
    groupsExportExcel: '/groups/export/excel',

    // IP Address endpoints
    ipAddresses: '/ip-addresses',
    ipAddressesActive: '/ip-addresses/active',
    ipAddressesBulkCreate: '/ip-addresses/bulk/create',
    ipAddressesBulkUpdate: '/ip-addresses/bulk/update',
    ipAddressesBulkDelete: '/ip-addresses/bulk/delete-records',
    ipAddressesUploadExcel: '/ip-addresses/upload/excel',
    ipAddressesExportExcel: '/ip-addresses/export/excel',

    // Task endpoints
    projectsTasks: '/projects/tasks',
    tasks: '/tasks',
    tasksExportExcel: '/tasks/export/excel',

    // Notification endpoints
    notifications: '/notifications',
    unreadCount: '/notifications/unread-count',
    markAllNotificationsRead: '/notifications/mark-all-read',
    markNotificationRead: '/notifications/:id/read',

    // Upload status
    uploadsStatus: '/uploads/status',
}

export default endpointConfig

