import { lazy } from 'react'
import { ADMIN, USER, SUPER_ADMIN, MANAGER, HR } from '@/constants/roles.constant'
import type { Routes } from '@/@types/routes'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

const conceptsRoute: Routes = [
    // AI Routes ----------------------------------------------
    {
        key: 'concepts.ai.chat',
        path: `${CONCEPTS_PREFIX_PATH}/ai/chat`,
        component: lazy(() => import('@/views/concepts/ai/Chat')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.ai.image',
        path: `${CONCEPTS_PREFIX_PATH}/ai/image`,
        component: lazy(() => import('@/views/concepts/ai/Image')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },



    // organization Routes ------------------------------

    // Client Group Routes ----------------------------------------------

    {
        key: 'concepts.organization.client-group',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-group`,
        component: lazy(
            () =>
                import('@/views/concepts/organization/client-group/ClientGroupList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-group.create',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-group/create`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-group.view',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-group/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-group.edit',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-group/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-group/ClientGroupFormPage'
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
        key: 'concepts.organization.client-company',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-company`,
        component: lazy(
            () =>
                import('@/views/concepts/organization/client-company/ClientCompanyList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-company.create',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-company/create`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-company/ClientCompanyFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-company.view',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-company/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-company/ClientCompanyFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-company.edit',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-company/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-company/ClientCompanyFormPage'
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
        key: 'concepts.organization.client-location',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-location`,
        component: lazy(
            () =>
                import('@/views/concepts/organization/client-location/ClientLocationList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-location.create',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-location/create`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-location/ClientLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-location.view',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-location/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-location/ClientLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-location.edit',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-location/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-location/ClientLocationFormPage'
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
        key: 'concepts.organization.client-sub-location',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-sub-location`,
        component: lazy(
            () =>
                import('@/views/concepts/organization/client-sub-location/ClientSubLocationList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-sub-location.create',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/create`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-sub-location/ClientSubLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-sub-location.view',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-sub-location/ClientSubLocationFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-sub-location.edit',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-sub-location/ClientSubLocationFormPage'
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
        key: 'concepts.organization.client-group',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-group`,
        component: lazy(
            () => import('@/views/concepts/organization/client-group/ClientGroupList'),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'gutterless',
        },
    },
    {
        key: 'concepts.organization.client-group.create',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-group/create`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-group.view',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-group/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-group/ClientGroupFormPage'
                ),
        ),
        authority: [],
        module: 'organization',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.organization.client-group.edit',
        path: `${CONCEPTS_PREFIX_PATH}/organization/client-group/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/organization/client-group/ClientGroupFormPage'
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
        key: 'concepts.groups',
        path: `${CONCEPTS_PREFIX_PATH}/groups`,
        component: lazy(() => import('@/views/concepts/groups/GroupList')),
        authority: [],
        module: 'group',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.groups.create',
        path: `${CONCEPTS_PREFIX_PATH}/groups/create`,
        component: lazy(() => import('@/views/concepts/groups/GroupFormPage')),
        authority: [],
        module: 'group',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.groups.view',
        path: `${CONCEPTS_PREFIX_PATH}/groups/view/:id`,
        component: lazy(() => import('@/views/concepts/groups/GroupFormPage')),
        authority: [],
        module: 'group',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.groups.edit',
        path: `${CONCEPTS_PREFIX_PATH}/groups/edit/:id`,
        component: lazy(() => import('@/views/concepts/groups/GroupFormPage')),
        authority: [],
        module: 'group',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Project Routes ----------------------------------------------

    {
        key: 'concepts.projects',
        path: `${CONCEPTS_PREFIX_PATH}/projects`,
        component: lazy(() => import('@/views/concepts/projects/ProjectList')),
        authority: [],
        module: 'project',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.projects.create',
        path: `${CONCEPTS_PREFIX_PATH}/projects/create`,
        component: lazy(
            () => import('@/views/concepts/projects/ProjectFormPage'),
        ),
        authority: [],
        module: 'project',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.projects.view',
        path: `${CONCEPTS_PREFIX_PATH}/projects/view/:id`,
        component: lazy(
            () => import('@/views/concepts/projects/ProjectFormPage'),
        ),
        authority: [],
        module: 'project',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.projects.edit',
        path: `${CONCEPTS_PREFIX_PATH}/projects/edit/:id`,
        component: lazy(
            () => import('@/views/concepts/projects/ProjectFormPage'),
        ),
        authority: [],
        module: 'project',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Task Routes ----------------------------------------------
    {
        key: 'concepts.tasks',
        path: `${CONCEPTS_PREFIX_PATH}/tasks`,
        component: lazy(() => import('@/views/concepts/tasks/TaskList')),
        authority: [],
        module: 'task',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.tasks.taskCreate',
        path: `${CONCEPTS_PREFIX_PATH}/tasks/create`,
        component: lazy(() => import('@/views/concepts/tasks/TaskFormPage')),
        authority: [],
        module: 'task',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.tasks.taskEdit',
        path: `${CONCEPTS_PREFIX_PATH}/tasks/edit/:id`,
        component: lazy(() => import('@/views/concepts/tasks/TaskFormPage')),
        authority: [],
        module: 'task',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Team Routes ---------------------------------------------------------
    /* ================= TEAMS LIST ================= */

    {
        key: 'concepts.teams',
        path: `${CONCEPTS_PREFIX_PATH}/teams`,
        component: lazy(() => import('@/views/concepts/teams/TeamsList')),
        authority: [],
        module: 'users',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.teams.create',
        path: `${CONCEPTS_PREFIX_PATH}/teams/create`,
        component: lazy(() => import('@/views/concepts/teams/TeamFormPage')),
        authority: [],
        module: 'users',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.teams.view',
        path: `${CONCEPTS_PREFIX_PATH}/teams/view/:id`,
        component: lazy(() => import('@/views/concepts/teams/TeamFormPage')),
        authority: [],
        module: 'users',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.teams.edit',
        path: `${CONCEPTS_PREFIX_PATH}/teams/edit/:id`,
        component: lazy(() => import('@/views/concepts/teams/TeamFormPage')),
        authority: [],
        module: 'users',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // IP Address Routes ---------------------------------------------------------

    {
        key: 'concepts.ip-addresses',
        path: `${CONCEPTS_PREFIX_PATH}/ip-addresses`,
        component: lazy(
            () => import('@/views/concepts/ip-addresses/IpAddressList'),
        ),
        authority: [],
        module: 'ip_address',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.ipAddresses.create',
        path: `${CONCEPTS_PREFIX_PATH}/ip-addresses/create`,
        component: lazy(
            () => import('@/views/concepts/ip-addresses/IpAddressFormPage'),
        ),
        authority: [],
        module: 'ip_address',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.ipAddresses.view',
        path: `${CONCEPTS_PREFIX_PATH}/ip-addresses/view/:id`,
        component: lazy(
            () => import('@/views/concepts/ip-addresses/IpAddressFormPage'),
        ),
        authority: [],
        module: 'ip_address',
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.ipAddresses.edit',
        path: `${CONCEPTS_PREFIX_PATH}/ip-addresses/edit/:id`,
        component: lazy(
            () => import('@/views/concepts/ip-addresses/IpAddressFormPage'),
        ),
        authority: [],
        module: 'ip_address',
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Account Routes ----------------------------------------------
    {
        key: 'concepts.account.activityLog',
        path: `${CONCEPTS_PREFIX_PATH}/account/activity-log`,
        component: lazy(() => import('@/views/concepts/accounts/ActivityLog')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.account.rolesPermission',
        path: `${CONCEPTS_PREFIX_PATH}/account/rolesPermission`,
        component: lazy(() => import('@/views/concepts/accounts/RolesPermissions/RolesPermissions')),
        authority: [ADMIN],
        meta: {
            pageContainerType: 'gutterless',
        },
    },
    {
        key: 'concepts.account.settings',
        path: `${CONCEPTS_PREFIX_PATH}/account/settings`,
        component: lazy(() => import('@/views/concepts/accounts/Settings/Settings')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Other Concepts Routes ----------------------------------------------
    {
        key: 'concepts.calendar',
        path: `${CONCEPTS_PREFIX_PATH}/calendar`,
        component: lazy(() => import('@/views/concepts/calendar/Calendar')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },
    {
        key: 'concepts.fileManager',
        path: `${CONCEPTS_PREFIX_PATH}/file-manager`,
        component: lazy(() => import('@/views/concepts/files/FileManager')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },
    {
        key: 'concepts.mail',
        path: `${CONCEPTS_PREFIX_PATH}/mail`,
        component: lazy(() => import('@/views/concepts/mail/Mail')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.chat',
        path: `${CONCEPTS_PREFIX_PATH}/chat`,
        component: lazy(() => import('@/views/concepts/chat/Chat')),
        authority: [],
        meta: {
            pageContainerType: 'contained',
        },
    },
]

export default conceptsRoute
