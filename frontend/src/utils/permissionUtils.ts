import type { User } from '@/@types/auth'

/**
 * 🔐 Permission System Utility
 * Handles module visibility and button-level permission checks
 */

export interface PermissionConfig {
    read?: boolean
    write?: boolean
    delete?: boolean
}

export interface UserPermissions extends Record<string, PermissionConfig | string[] | boolean> {
    all?: boolean | string[]
}

/**
 * Check if user has any permission for a module
 * If any permission exists (read/write/delete), module should be visible
 */
export const hasModuleAccess = (
    user: User | null,
    module: string
): boolean => {
    if (!user || !user.permissions) return false;
    
    // Admin has access to everything
    if (user.role === 'ADMIN') return true;
    
    // Handle all permission - both boolean and array types
    const allPerm = user.permissions.all;
    if (allPerm === true) return true;
    if (Array.isArray(allPerm) && allPerm.length > 0) return true;
    
    const modulePermissions = user.permissions[module];
    if (!modulePermissions) return false;
    
    // If it's a boolean, return its value
    if (typeof modulePermissions === 'boolean') {
        return modulePermissions;
    }
    
    // If it's an array (old format), check if it has any permissions
    if (Array.isArray(modulePermissions)) {
        return modulePermissions.length > 0;
    }
    
    // If it's an object, check if any permission exists
    if (typeof modulePermissions === 'object' && modulePermissions !== null) {
        const config = modulePermissions as PermissionConfig;
        return !!(
            config.read ||
            config.write ||
            config.delete
        );
    }
    
    return false;
};

/**
 * Check specific action permission
 */
export const hasPermission = (
    user: User | null,
    module: string,
    action: 'read' | 'write' | 'delete'
): boolean => {
    if (!user || !user.permissions) return false;
    
    // Admin has all permissions
    if (user.role === 'ADMIN') return true;
    
    // Handle array-based "all" permission
    const allPerm = user.permissions.all;
    if (Array.isArray(allPerm) && allPerm.includes(action)) {
        return true;
    }
    
    // Handle boolean "all" permission
    if (allPerm === true) return true;
    
    const modulePermissions = user.permissions[module];
    if (!modulePermissions) return false;
    
    // If it's a boolean and true, user has all permissions for that module
    if (typeof modulePermissions === 'boolean') {
        return modulePermissions;
    }
    
    // Handle array format (old permission system)
    if (Array.isArray(modulePermissions)) {
        return modulePermissions.includes(action) || 
               modulePermissions.includes('all') ||
               (action === 'read' && modulePermissions.includes('view'));
    }
    
    // Check specific action permission in object format
    if (typeof modulePermissions === 'object' && modulePermissions !== null) {
        const config = modulePermissions as PermissionConfig;
        return config[action] === true;
    }
    
    return false;
};

/**
 * Check if user can perform specific operations
 */
export const canRead = (user: User | null, module: string) => 
    hasPermission(user, module, 'read');

export const canWrite = (user: User | null, module: string) => 
    hasPermission(user, module, 'write');

export const canDelete = (user: User | null, module: string) => 
    hasPermission(user, module, 'delete');

/**
 * Module names mapping for consistency
 */
export const MODULES = {
    ORGANIZATION: 'organization',
    PROJECTS: 'projects',
    TASKS: 'tasks',
    USERS: 'users',
    TEAMS: 'teams',
    CLIENT_GROUPS: 'clientGroups',
    CLIENT_COMPANIES: 'clientCompanies',
    CLIENT_LOCATIONS: 'clientLocations',
    SUB_LOCATIONS: 'subLocations',
    IP_ADDRESSES: 'ipAddresses',
    REPORTS: 'reports',
    GROUPS: 'groups'
} as const;

/**
 * Get permission denied message
 */
export const getPermissionDeniedMessage = (action: string) => 
    `Permission denied: You don't have access to ${action} this item.`;

/**
 * Higher-order component helper for permission-based rendering
 */
export const withPermissionCheck = (
    user: User | null,
    module: string,
    action: 'read' | 'write' | 'delete',
    component: React.ReactNode,
    fallback: React.ReactNode = null
) => {
    return hasPermission(user, module, action) ? component : fallback;
};

/**
 * Hook-style permission checker
 */
export const usePermissions = (user: User | null) => {
    return {
        hasModuleAccess: (module: string) => hasModuleAccess(user, module),
        canRead: (module: string) => canRead(user, module),
        canWrite: (module: string) => canWrite(user, module),
        canDelete: (module: string) => canDelete(user, module),
        hasPermission: (module: string, action: 'read' | 'write' | 'delete') => 
            hasPermission(user, module, action),
    };
};

/**
 * Get available modules for user (only modules with at least one permission)
 */
export const getAvailableModules = (user: User | null): string[] => {
    if (!user || !user.permissions) return [];
    
    if (user.role === 'ADMIN') {
        return Object.values(MODULES);
    }
    
    const allPerm = user.permissions.all;
    if (allPerm === true || (Array.isArray(allPerm) && allPerm.length > 0)) {
        return Object.values(MODULES);
    }
    
    return Object.keys(user.permissions).filter(module => 
        hasModuleAccess(user, module)
    );
};