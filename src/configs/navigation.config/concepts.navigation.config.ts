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
        icon: '',
        type: NAV_ITEM_TYPE_TITLE,
        authority: [ADMIN, USER],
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
                icon: '',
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
                icon: '',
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
                icon: '',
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

            // User Module ---------------------------------------------------------
            {
                key: 'concepts.users',
                path: `${CONCEPTS_PREFIX_PATH}/users`,
                title: 'Team',
                translateKey: 'nav.users',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.usersDesc',
                        label: 'Manage your users',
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
                icon: '',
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
                icon: '',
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

            /* ================= PROJECT → TASKS (NAV ONLY) ================= */

            {
                key: 'concepts.project.tasks.myPending',
                path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-pending`,
                title: 'My Pending Tasks',
                translateKey: 'nav.myPendingTasks',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.myPendingTasksDesc',
                        label: 'My pending tasks',
                    },
                },
                subMenu: [],
            },

            {
                key: 'concepts.project.tasks.myCompleted',
                path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-completed`,
                title: 'My Completed Tasks',
                translateKey: 'nav.myCompletedTasks',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.myCompletedTasksDesc',
                        label: 'My completed tasks',
                    },
                },
                subMenu: [],
            },

            {
                key: 'concepts.project.tasks.teamPending',
                path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending`,
                title: 'Team Pending Tasks',
                translateKey: 'nav.teamPendingTasks',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.teamPendingTasksDesc',
                        label: 'Team pending tasks',
                    },
                },
                subMenu: [],
            },

            {
                key: 'concepts.project.tasks.teamCompleted',
                path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-completed`,
                title: 'Team Completed Tasks',
                translateKey: 'nav.teamCompletedTasks',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.teamCompletedTasksDesc',
                        label: 'Team completed tasks',
                    },
                },
                subMenu: [],
            },

            {
                key: 'concepts.project.tasks.reviewMy',
                path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-my`,
                title: 'Review My Tasks',
                translateKey: 'nav.reviewMyTasks',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.reviewMyTasksDesc',
                        label: 'Tasks to review by me',
                    },
                },
                subMenu: [],
            },

            {
                key: 'concepts.project.tasks.reviewTeam',
                path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-team`,
                title: 'Review Team Tasks',
                translateKey: 'nav.reviewTeamTasks',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                meta: {
                    description: {
                        translateKey: 'nav.reviewTeamTasksDesc',
                        label: 'Team tasks to review',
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
                icon: '',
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
                        key: 'concepts.account.activityLog',
                        path: `/concepts/account/activity-log`,
                        title: 'Activity log',
                        translateKey: 'nav.conceptsAccount.activityLog',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsAccount.activityLogDesc',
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
                                label: 'View recent activities',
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
                icon: '',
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
                icon: '',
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
                icon: '',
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
                icon: '',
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
                icon: '',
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
