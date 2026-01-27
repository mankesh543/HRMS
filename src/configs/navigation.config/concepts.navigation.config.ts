import {
    NAV_ITEM_TYPE_TITLE,
    NAV_ITEM_TYPE_COLLAPSE,
    NAV_ITEM_TYPE_ITEM,
} from '@/constants/navigation.constant'
import { ADMIN, USER, SUPER_ADMIN, MANAGER, HR } from '@/constants/roles.constant'
import type { NavigationTree } from '@/@types/navigation'
import { CONCEPTS_PREFIX_PATH, DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'

const conceptsNavigationConfig: NavigationTree[] = [
    {
        key: 'concepts',
        path: '',
        title: 'Concepts',
        translateKey: 'nav.concepts',
        icon: 'concepts',
        type: NAV_ITEM_TYPE_TITLE,
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: {
            horizontalMenu: {
                layout: 'columns',
                columns: 4,
            },
        },
        subMenu: [
            // Organization Module ----------------------------------------------
            {
                key: 'concepts.organization',
                path: '',
                title: 'Organization',
                translateKey: 'nav.conceptsOrganization.organization',
                icon: 'organizationIcon',
                type: NAV_ITEM_TYPE_COLLAPSE,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey:
                            'nav.conceptsOrganization.organizationDesc',
                        label: 'Manage organization structure',
                    },
                },
                subMenu: [
                    {
                        key: 'concepts.organization.client-group',
                        path: `${CONCEPTS_PREFIX_PATH}/organization/client-group`,
                        title: 'Client Group',
                        translateKey: 'nav.conceptsOrganization.clientGroup',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsOrganization.clientGroupDesc',
                                label: 'Manage your client groups',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'concepts.organization.client-company',
                        path: `${CONCEPTS_PREFIX_PATH}/organization/client-company`,
                        title: 'Company',
                        translateKey: 'nav.conceptsOrganization.clientCompany',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsOrganization.CompanyDesc',
                                label: 'Manage your client companies',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'concepts.organization.client-location',
                        path: `${CONCEPTS_PREFIX_PATH}/organization/client-location`,
                        title: 'Location',
                        translateKey: 'nav.conceptsOrganization.clientLocation',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsOrganization.LocationDesc',
                                label: 'Manage your client locations',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'concepts.organization.client-sub-location',
                        path: `${CONCEPTS_PREFIX_PATH}/organization/client-sub-location`,
                        title: 'SubLocation',
                        translateKey: 'nav.conceptsOrganization.SubLocation',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsOrganization.SubLocationDesc',
                                label: 'Manage your client subLocations',
                            },
                        },
                        subMenu: [],
                    },
                ],
            },

            // Project Module ----------------------------------------------
            {
                key: 'concepts.projects',
                path: `${CONCEPTS_PREFIX_PATH}/projects`,
                title: 'Projects',
                translateKey: 'nav.projects',
                icon: 'projectsIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.projectsDesc',
                        label: 'Manage your projects',
                    },
                },
                subMenu: [],
            },

            // Tasks Module ----------------------------------------------
            {
                key: 'concepts.tasks',
                path: `${CONCEPTS_PREFIX_PATH}/tasks`,
                title: 'Tasks',
                translateKey: 'nav.tasks',
                icon: 'tasksIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.tasksDesc',
                        label: 'Manage all tasks',
                    },
                },
                subMenu: [],
            },

            // team Module ---------------------------------------------------------
            {
                key: 'concepts.teams',
                path: `${CONCEPTS_PREFIX_PATH}/teams`,
                title: 'Team',
                translateKey: 'nav.teams',
                icon: 'teamIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.teamsDesc',
                        label: 'Manage your teams',
                    },
                },
                subMenu: [],
            },

            // Group Module ----------------------------------------------
            {
                key: 'concepts.groups',
                path: `${CONCEPTS_PREFIX_PATH}/groups`,
                title: 'Groups',
                translateKey: 'nav.groups',
                icon: 'groupIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.groupsDesc',
                        label: 'Manage your groups',
                    },
                },
                subMenu: [],
            },

            // IP Address Module ----------------------------------------------
            {
                key: 'concepts.ip-addresses',
                path: `${CONCEPTS_PREFIX_PATH}/ip-addresses`,
                title: 'IP Address',
                translateKey: 'nav.ipAddresses',
                icon: 'ipAddressIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.ipAddressesDesc',
                        label: 'Manage your IP addresses',
                    },
                },
                subMenu: [],
            },

            // Other Modules ----------------------------------------------

            {
                key: 'concepts.account',
                path: '',
                title: 'Account',
                translateKey: 'nav.conceptsAccount.account',
                icon: 'accountIcon',
                type: NAV_ITEM_TYPE_COLLAPSE,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.conceptsAccount.accountDesc',
                        label: 'Account settings and info',
                    },
                },
                subMenu: [
                    {
                        key: 'concepts.account.settings',
                        path: `/concepts/account/settings`,
                        title: 'Settings',
                        translateKey: 'nav.conceptsAccount.settings',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey: 'nav.conceptsAccount.settingsDesc',
                                label: 'Account settings',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'concepts.account.activityLog',
                        path: `/concepts/account/activity-log`,
                        title: 'Activity Log',
                        translateKey: 'nav.conceptsAccount.activityLog',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey: 'nav.conceptsAccount.activityLogDesc',
                                label: 'View recent activities',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'concepts.account.rolesPermission',
                        path: `/concepts/account/rolesPermission`,
                        title: 'Roles & Permission',
                        translateKey: 'nav.conceptsAccount.rolesPermission',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsAccount.rolesPermission',
                                label: 'Manage roles and permissions',
                            },
                        },
                        subMenu: [],
                    },
                ],
            },
            {
                key: 'concepts.calendar',
                path: `/concepts/calendar`,
                title: 'Calendar',
                translateKey: 'nav.calendar',
                icon: 'calendarIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.calendarDesc',
                        label: 'Schedule and events',
                    },
                },
                subMenu: [],
            },
            {
                key: 'concepts.fileManager',
                path: `/concepts/file-manager`,
                title: 'File Manager',
                translateKey: 'nav.fileManager',
                icon: 'filesManagerIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.fileManagerDesc',
                        label: 'Manage your files',
                    },
                },
                subMenu: [],
            },
            {
                key: 'concepts.mail',
                path: `/concepts/mail`,
                title: 'Mail',
                translateKey: 'nav.mail',
                icon: 'mailIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.mailDesc',
                        label: 'Manage your emails',
                    },
                },
                subMenu: [],
            },
            {
                key: 'concepts.chat',
                path: `/concepts/chat`,
                title: 'Chat',
                translateKey: 'nav.chat',
                icon: 'chatIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.chatDesc',
                        label: 'Chat with friends',
                    },
                },
                subMenu: [],
            },

            {
                key: 'concepts.ai',
                path: '',
                title: 'AI',
                translateKey: 'nav.conceptsAi.ai',
                icon: 'aiIcon',
                type: NAV_ITEM_TYPE_COLLAPSE,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.conceptsAi.aiDesc',
                        label: 'AI tools and resources',
                    },
                },
                subMenu: [
                    {
                        key: 'concepts.ai.chat',
                        path: `/concepts/ai/chat`,
                        title: 'Chat',
                        translateKey: 'nav.conceptsAi.chat',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey: 'nav.conceptsAi.chatDesc',
                                label: 'AI-powered chat systems',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'concepts.ai.image',
                        path: `/concepts/ai/image`,
                        title: 'Image',
                        translateKey: 'nav.conceptsAi.image',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey: 'nav.conceptsAi.imageDesc',
                                label: 'AI image processing',
                            },
                        },
                        subMenu: [],
                    },
                ],
            },
        ],
    },
]

export default conceptsNavigationConfig
