import {
    NAV_ITEM_TYPE_TITLE,
    NAV_ITEM_TYPE_COLLAPSE,
    NAV_ITEM_TYPE_ITEM,
} from '@/constants/navigation.constant'
import { ADMIN, USER } from '@/constants/roles.constant'
import type { NavigationTree } from '@/@types/navigation'
import { WORKSPACE_PREFIX_PATH, DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'

const workspaceNavigationConfig: NavigationTree[] = [
    {
        key: 'workspace',
        path: '',
        title: 'Workspace',
        translateKey: 'nav.workspace',
        icon: 'workspace',
        type: NAV_ITEM_TYPE_TITLE,
        authority: [],
        meta: {
            horizontalMenu: {
                layout: 'default',
            },
        },
        subMenu: [
            // Organization Module ----------------------------------------------
            {
                key: 'workspace.organization',
                path: '',
                title: 'Organization',
                translateKey: 'nav.workspaceOrganization.organization',
                icon: 'organizationIcon',
                type: NAV_ITEM_TYPE_COLLAPSE,
                authority: [],
                module: 'organization',
                meta: {
                    description: {
                        translateKey:
                            'nav.workspaceOrganization.organizationDesc',
                        label: 'Manage organization structure',
                    },
                },
                subMenu: [
                    {
                        key: 'workspace.organization.client-group',
                        path: `${WORKSPACE_PREFIX_PATH}/organization/client-group`,
                        title: 'Client Group',
                        translateKey: 'nav.workspaceOrganization.clientGroup',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.workspaceOrganization.clientGroupDesc',
                                label: 'Manage your client groups',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'workspace.organization.client-company',
                        path: `${WORKSPACE_PREFIX_PATH}/organization/client-company`,
                        title: 'Company',
                        translateKey: 'nav.workspaceOrganization.clientCompany',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.workspaceOrganization.clientCompanyDesc',
                                label: 'Manage your client companies',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'workspace.organization.client-location',
                        path: `${WORKSPACE_PREFIX_PATH}/organization/client-location`,
                        title: 'Location',
                        translateKey: 'nav.workspaceOrganization.clientLocation',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.workspaceOrganization.clientLocationDesc',
                                label: 'Manage your client locations',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'workspace.organization.client-sub-location',
                        path: `${WORKSPACE_PREFIX_PATH}/organization/client-sub-location`,
                        title: 'SubLocation',
                        translateKey: 'nav.workspaceOrganization.clientSubLocation',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.workspaceOrganization.clientSubLocationDesc',
                                label: 'Manage your client subLocations',
                            },
                        },
                        subMenu: [],
                    },
                ],
            },

            // Project Module ----------------------------------------------
            {
                key: 'workspace.projects',
                path: `${WORKSPACE_PREFIX_PATH}/projects`,
                title: 'Projects',
                translateKey: 'nav.projects',
                icon: 'projectsIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [],
                module: 'project',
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
                key: 'workspace.tasks',
                path: `${WORKSPACE_PREFIX_PATH}/tasks`,
                title: 'Tasks',
                translateKey: 'nav.tasks',
                icon: 'tasksIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [],
                module: 'task',
                meta: {
                    description: {
                        translateKey: 'nav.tasksDesc',
                        label: 'Manage tasks',
                    },
                },
                subMenu: [],
            },

            // team Module ---------------------------------------------------------
            {
                key: 'workspace.teams',
                path: `${WORKSPACE_PREFIX_PATH}/teams`,
                title: 'Team',
                translateKey: 'nav.teams',
                icon: 'teamIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [],
                module: 'team',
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
                key: 'workspace.groups',
                path: `${WORKSPACE_PREFIX_PATH}/groups`,
                title: 'Groups',
                translateKey: 'nav.groups',
                icon: 'groupIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [],
                module: 'group',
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
                key: 'workspace.ip-addresses',
                path: `${WORKSPACE_PREFIX_PATH}/ip-addresses`,
                title: 'IP Address',
                translateKey: 'nav.ipAddresses',
                icon: 'ipAddressIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [],
                module: 'ip_address',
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
                key: 'workspace.account',
                path: '',
                title: 'Account',
                translateKey: 'nav.workspaceAccount.account',
                icon: 'accountIcon',
                type: NAV_ITEM_TYPE_COLLAPSE,
                authority: [],
                meta: {
                    description: {
                        translateKey: 'nav.workspaceAccount.accountDesc',
                        label: 'Account settings and info',
                    },
                },
                subMenu: [
                    {
                        key: 'workspace.account.settings',
                        path: `/workspace/account/settings`,
                        title: 'Settings',
                        translateKey: 'nav.workspaceAccount.settings',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [],
                        meta: {
                            description: {
                                translateKey: 'nav.workspaceAccount.settingsDesc',
                                label: 'Account settings',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'workspace.account.rolesPermission',
                        path: `/workspace/account/rolesPermission`,
                        title: 'Roles & Permission',
                        translateKey: 'nav.workspaceAccount.rolesPermission',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [ADMIN],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.workspaceAccount.rolesPermission',
                                label: 'Manage roles and permissions',
                            },
                        },
                        subMenu: [],
                    },
                ],
            },
            {
                key: 'workspace.calendar',
                path: `/workspace/calendar`,
                title: 'Calendar',
                translateKey: 'nav.calendar',
                icon: 'calendarIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [],
                module: 'others',
                moduleAction: 'calendar',
                meta: {
                    description: {
                        translateKey: 'nav.calendarDesc',
                        label: 'Schedule and events',
                    },
                },
                subMenu: [],
            },
            {
                key: 'workspace.fileManager',
                path: `/workspace/file-manager`,
                title: 'File Manager',
                translateKey: 'nav.fileManager',
                icon: 'filesManagerIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [],
                module: 'others',
                moduleAction: 'fileManager',
                meta: {
                    description: {
                        translateKey: 'nav.fileManagerDesc',
                        label: 'Manage your files',
                    },
                },
                subMenu: [],
            },
            {
                key: 'workspace.mail',
                path: `/workspace/mail`,
                title: 'Mail',
                translateKey: 'nav.mail',
                icon: 'mailIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [],
                module: 'others',
                moduleAction: 'mail',
                meta: {
                    description: {
                        translateKey: 'nav.mailDesc',
                        label: 'Manage your emails',
                    },
                },
                subMenu: [],
            },
            {
                key: 'workspace.chat',
                path: `/workspace/chat`,
                title: 'Chat',
                translateKey: 'nav.chat',
                icon: 'chatIcon',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [],
                module: 'others',
                moduleAction: 'chat',
                meta: {
                    description: {
                        translateKey: 'nav.chatDesc',
                        label: 'Chat with friends',
                    },
                },
                subMenu: [],
            },

            {
                key: 'workspace.ai',
                path: '',
                title: 'AI',
                translateKey: 'nav.workspaceAi.ai',
                icon: 'aiIcon',
                type: NAV_ITEM_TYPE_COLLAPSE,
                authority: [],
                module: 'others',
                moduleAction: 'ai',
                meta: {
                    description: {
                        translateKey: 'nav.workspaceAi.aiDesc',
                        label: 'AI tools and resources',
                    },
                },
                subMenu: [
                    {
                        key: 'workspace.ai.chat',
                        path: `/workspace/ai/chat`,
                        title: 'Chat',
                        translateKey: 'nav.workspaceAi.chat',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [],
                        meta: {
                            description: {
                                translateKey: 'nav.workspaceAi.chatDesc',
                                label: 'AI-powered chat systems',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'workspace.ai.image',
                        path: `/workspace/ai/image`,
                        title: 'Image',
                        translateKey: 'nav.workspaceAi.image',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [],
                        meta: {
                            description: {
                                translateKey: 'nav.workspaceAi.imageDesc',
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

export default workspaceNavigationConfig
