import { lazy } from 'react'
import { ADMIN, USER } from '@/constants/roles.constant'
import type { Routes } from '@/@types/routes'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'

const workspaceRoute: Routes = [
    // AI Routes ----------------------------------------------
    {
        key: 'workspace.ai.chat',
        path: `${WORKSPACE_PREFIX_PATH}/ai/chat`,
        component: lazy(() => import('@/views/workspace/ai/Chat')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.ai.image',
        path: `${WORKSPACE_PREFIX_PATH}/ai/image`,
        component: lazy(() => import('@/views/workspace/ai/Image')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },



    // organization Routes ------------------------------

    // Client Group Routes ----------------------------------------------

    {
        key: 'workspace.organization.client-group',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-group`,
        component: lazy(
            () =>
                import('@/views/workspace/organization/client-group/ClientGroupList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-group.create',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-group/create`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-group.view',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-group/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-group.edit',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-group/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Client Company Routes ----------------------------------------------

    {
        key: 'workspace.organization.client-company',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-company`,
        component: lazy(
            () =>
                import('@/views/workspace/organization/client-company/ClientCompanyList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-company.create',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-company/create`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-company/ClientCompanyFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-company.view',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-company/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-company/ClientCompanyFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-company.edit',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-company/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-company/ClientCompanyFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Client Location Routes ----------------------------------------------

    {
        key: 'workspace.organization.client-location',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-location`,
        component: lazy(
            () =>
                import('@/views/workspace/organization/client-location/ClientLocationList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-location.create',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-location/create`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-location/ClientLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-location.view',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-location/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-location/ClientLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-location.edit',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-location/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-location/ClientLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Client Sub Location Routes ----------------------------------------------

    {
        key: 'workspace.organization.client-sub-location',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-sub-location`,
        component: lazy(
            () =>
                import('@/views/workspace/organization/client-sub-location/ClientSubLocationList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-sub-location.create',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-sub-location/create`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-sub-location/ClientSubLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-sub-location.view',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-sub-location/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-sub-location/ClientSubLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-sub-location.edit',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-sub-location/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-sub-location/ClientSubLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Client Groups Routes (New Backend-Connected Module) ----------------------------------------------

    {
        key: 'workspace.organization.client-group',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-group`,
        component: lazy(
            () => import('@/views/workspace/organization/client-group/ClientGroupList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'gutterless',
        },
    },
    {
        key: 'workspace.organization.client-group.create',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-group/create`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-group.view',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-group/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.organization.client-group.edit',
        path: `${WORKSPACE_PREFIX_PATH}/organization/client-group/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/workspace/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Group Routes ----------------------------------------------

    {
        key: 'workspace.groups',
        path: `${WORKSPACE_PREFIX_PATH}/groups`,
        component: lazy(() => import('@/views/workspace/groups/GroupList')),
        authority: [],
        module: 'group',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.groups.create',
        path: `${WORKSPACE_PREFIX_PATH}/groups/create`,
        component: lazy(() => import('@/views/workspace/groups/GroupFormPage')),
        authority: [],
        module: 'group',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.groups.view',
        path: `${WORKSPACE_PREFIX_PATH}/groups/view/:id`,
        component: lazy(() => import('@/views/workspace/groups/GroupFormPage')),
        authority: [],
        module: 'group',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.groups.edit',
        path: `${WORKSPACE_PREFIX_PATH}/groups/edit/:id`,
        component: lazy(() => import('@/views/workspace/groups/GroupFormPage')),
        authority: [],
        module: 'group',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Project Routes ----------------------------------------------

    {
        key: 'workspace.projects',
        path: `${WORKSPACE_PREFIX_PATH}/projects`,
        component: lazy(() => import('@/views/workspace/projects/ProjectList')),
        authority: [],
        module: 'project',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.projects.create',
        path: `${WORKSPACE_PREFIX_PATH}/projects/create`,
        component: lazy(
            () => import('@/views/workspace/projects/ProjectFormPage'),
        ),
        authority: [],
        module: 'project',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.projects.view',
        path: `${WORKSPACE_PREFIX_PATH}/projects/view/:id`,
        component: lazy(
            () => import('@/views/workspace/projects/ProjectFormPage'),
        ),
        authority: [],
        module: 'project',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.projects.edit',
        path: `${WORKSPACE_PREFIX_PATH}/projects/edit/:id`,
        component: lazy(
            () => import('@/views/workspace/projects/ProjectFormPage'),
        ),
        authority: [],
        module: 'project',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Task Routes ----------------------------------------------
    {
        key: 'workspace.tasks',
        path: `${WORKSPACE_PREFIX_PATH}/tasks`,
        component: lazy(() => import('@/views/workspace/tasks/TaskList')),
        authority: [],
        module: 'task',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.tasks.taskCreate',
        path: `${WORKSPACE_PREFIX_PATH}/tasks/create`,
        component: lazy(() => import('@/views/workspace/tasks/TaskFormPage')),
        authority: [],
        module: 'task',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.tasks.taskEdit',
        path: `${WORKSPACE_PREFIX_PATH}/tasks/edit/:id`,
        component: lazy(() => import('@/views/workspace/tasks/TaskFormPage')),
        authority: [],
        module: 'task',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Team Routes ---------------------------------------------------------
    /* ================= TEAMS LIST ================= */

    {
        key: 'workspace.teams',
        path: `${WORKSPACE_PREFIX_PATH}/teams`,
        component: lazy(() => import('@/views/workspace/teams/TeamsList')),
        authority: [],
        module: 'team',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.teams.create',
        path: `${WORKSPACE_PREFIX_PATH}/teams/create`,
        component: lazy(() => import('@/views/workspace/teams/TeamFormPage')),
        authority: [],
        module: 'team',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.teams.view',
        path: `${WORKSPACE_PREFIX_PATH}/teams/view/:id`,
        component: lazy(() => import('@/views/workspace/teams/TeamFormPage')),
        authority: [],
        module: 'team',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.teams.edit',
        path: `${WORKSPACE_PREFIX_PATH}/teams/edit/:id`,
        component: lazy(() => import('@/views/workspace/teams/TeamFormPage')),
        authority: [],
        module: 'team',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // IP Address Routes ---------------------------------------------------------

    {
        key: 'workspace.ip-addresses',
        path: `${WORKSPACE_PREFIX_PATH}/ip-addresses`,
        component: lazy(
            () => import('@/views/workspace/ip-addresses/IpAddressList'),
        ),
        authority: [],
        module: 'ip_address',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.ipAddresses.create',
        path: `${WORKSPACE_PREFIX_PATH}/ip-addresses/create`,
        component: lazy(
            () => import('@/views/workspace/ip-addresses/IpAddressFormPage'),
        ),
        authority: [],
        module: 'ip_address',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.ipAddresses.view',
        path: `${WORKSPACE_PREFIX_PATH}/ip-addresses/view/:id`,
        component: lazy(
            () => import('@/views/workspace/ip-addresses/IpAddressFormPage'),
        ),
        authority: [],
        module: 'ip_address',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.ipAddresses.edit',
        path: `${WORKSPACE_PREFIX_PATH}/ip-addresses/edit/:id`,
        component: lazy(
            () => import('@/views/workspace/ip-addresses/IpAddressFormPage'),
        ),
        authority: [],
        module: 'ip_address',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Account Routes ----------------------------------------------
    {
        key: 'workspace.account.activityLog',
        path: `${WORKSPACE_PREFIX_PATH}/account/activity-log`,
        component: lazy(() => import('@/views/workspace/accounts/ActivityLog')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.account.rolesPermission',
        path: `${WORKSPACE_PREFIX_PATH}/account/rolesPermission`,
        component: lazy(() => import('@/views/workspace/accounts/RolesPermissions/RolesPermissions')),
        authority: [ADMIN],
        meta: {
            pageContainerType: 'gutterless',
        },
    },
    {
        key: 'workspace.account.settings',
        path: `${WORKSPACE_PREFIX_PATH}/account/settings`,
        component: lazy(() => import('@/views/workspace/accounts/Settings/Settings')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Other workspace Routes ----------------------------------------------
    {
        key: 'workspace.calendar',
        path: `${WORKSPACE_PREFIX_PATH}/calendar`,
        component: lazy(() => import('@/views/workspace/calendar/Calendar')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },
    {
        key: 'workspace.fileManager',
        path: `${WORKSPACE_PREFIX_PATH}/file-manager`,
        component: lazy(() => import('@/views/workspace/files/FileManager')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },
    {
        key: 'workspace.mail',
        path: `${WORKSPACE_PREFIX_PATH}/mail`,
        component: lazy(() => import('@/views/workspace/mail/Mail')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'workspace.chat',
        path: `${WORKSPACE_PREFIX_PATH}/chat`,
        component: lazy(() => import('@/views/workspace/chat/Chat')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },
]

export default workspaceRoute
