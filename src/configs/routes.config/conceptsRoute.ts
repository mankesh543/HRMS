import { lazy } from 'react'
import { ADMIN, USER } from '@/constants/roles.constant'
import type { Routes } from '@/@types/routes'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

const conceptsRoute: Routes = [
    // AI Routes ----------------------------------------------
    {
        key: 'concepts.ai.chat',
        path: `${CONCEPTS_PREFIX_PATH}/ai/chat`,
        component: lazy(() => import('@/views/concepts/ai/Chat')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.ai.image',
        path: `${CONCEPTS_PREFIX_PATH}/ai/image`,
        component: lazy(() => import('@/views/concepts/ai/Image')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },

    // Customer Routes ----------------------------------------------
    {
        key: 'concepts.customers.customerList',
        path: `${CONCEPTS_PREFIX_PATH}/customers/customer-list`,
        component: lazy(
            () => import('@/views/concepts/customers/CustomerList'),
        ),
        authority: [ADMIN, USER],
    },
    {
        key: 'concepts.customers.customerEdit',
        path: `${CONCEPTS_PREFIX_PATH}/customers/customer-edit/:id`,
        component: lazy(
            () => import('@/views/concepts/customers/CustomerEdit'),
        ),
        authority: [ADMIN, USER],
        meta: {
            header: {
                title: 'Edit customer',
                description:
                    'Manage customer details, purchase history, and preferences.',
                contained: true,
            },
            footer: false,
        },
    },
    {
        key: 'concepts.customers.customerCreate',
        path: `${CONCEPTS_PREFIX_PATH}/customers/customer-create`,
        component: lazy(
            () => import('@/views/concepts/customers/CustomerCreate'),
        ),
        authority: [ADMIN, USER],
        meta: {
            header: {
                title: 'Create customer',
                description:
                    'Manage customer details, track purchases, and update preferences easily.',
                contained: true,
            },
            footer: false,
        },
    },
    {
        key: 'concepts.customers.customerDetails',
        path: `${CONCEPTS_PREFIX_PATH}/customers/customer-details/:id`,
        component: lazy(
            () => import('@/views/concepts/customers/CustomerDetails'),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Client Groups Routes (New Backend-Connected Module) ----------------------------------------------

    {
        key: 'concepts.client-groups',
        path: `${CONCEPTS_PREFIX_PATH}/client-groups`,
        component: lazy(
            () => import('@/views/concepts/client-groups/ClientGroupsList'),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'gutterless',
        },
    },
    {
        key: 'concepts.client-groups.create',
        path: `${CONCEPTS_PREFIX_PATH}/client-groups/create`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/client-groups/ClientGroupFormPage'
                ),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.client-groups.view',
        path: `${CONCEPTS_PREFIX_PATH}/client-groups/view/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/client-groups/ClientGroupFormPage'
                ),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.client-groups.edit',
        path: `${CONCEPTS_PREFIX_PATH}/client-groups/edit/:id`,
        component: lazy(
            () =>
                import(
                    '@/views/concepts/client-groups/ClientGroupFormPage'
                ),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Group Routes ----------------------------------------------

    {
        key: 'concepts.groups',
        path: `${CONCEPTS_PREFIX_PATH}/groups`,
        component: lazy(() => import('@/views/concepts/groups/GroupList')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.groups.create',
        path: `${CONCEPTS_PREFIX_PATH}/groups/create`,
        component: lazy(() => import('@/views/concepts/groups/GroupFormPage')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.groups.view',
        path: `${CONCEPTS_PREFIX_PATH}/groups/view/:id`,
        component: lazy(() => import('@/views/concepts/groups/GroupFormPage')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.groups.edit',
        path: `${CONCEPTS_PREFIX_PATH}/groups/edit/:id`,
        component: lazy(() => import('@/views/concepts/groups/GroupFormPage')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Project Routes ----------------------------------------------

    {
        key: 'concepts.projects',
        path: `${CONCEPTS_PREFIX_PATH}/projects`,
        component: lazy(() => import('@/views/concepts/projects/ProjectList')),
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },

    // User Routes ---------------------------------------------------------
    /* ================= USERS LIST ================= */

    {
        key: 'concepts.users',
        path: `${CONCEPTS_PREFIX_PATH}/users`,
        component: lazy(() => import('@/views/concepts/users/UsersList')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.users.create',
        path: `${CONCEPTS_PREFIX_PATH}/users/create`,
        component: lazy(() => import('@/views/concepts/users/UserFormPage')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.users.view',
        path: `${CONCEPTS_PREFIX_PATH}/users/view/:id`,
        component: lazy(() => import('@/views/concepts/users/UserFormPage')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.users.edit',
        path: `${CONCEPTS_PREFIX_PATH}/users/edit/:id`,
        component: lazy(() => import('@/views/concepts/users/UserFormPage')),
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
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
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Account Routes ----------------------------------------------
    {
        key: 'concepts.account.activityLog',
        path: `${CONCEPTS_PREFIX_PATH}/account/activity-log`,
        component: lazy(() => import('@/views/concepts/accounts/ActivityLog')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },

    // Other Concepts Routes ----------------------------------------------
    {
        key: 'concepts.calendar',
        path: `${CONCEPTS_PREFIX_PATH}/calendar`,
        component: lazy(() => import('@/views/concepts/calendar/Calendar')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },
    {
        key: 'concepts.fileManager',
        path: `${CONCEPTS_PREFIX_PATH}/file-manager`,
        component: lazy(() => import('@/views/concepts/files/FileManager')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },
    {
        key: 'concepts.mail',
        path: `${CONCEPTS_PREFIX_PATH}/mail`,
        component: lazy(() => import('@/views/concepts/mail/Mail')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'concepts.chat',
        path: `${CONCEPTS_PREFIX_PATH}/chat`,
        component: lazy(() => import('@/views/concepts/chat/Chat')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
]

export default conceptsRoute
