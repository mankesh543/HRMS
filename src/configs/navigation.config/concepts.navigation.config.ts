import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    NAV_ITEM_TYPE_TITLE,
    NAV_ITEM_TYPE_COLLAPSE,
    NAV_ITEM_TYPE_ITEM,
} from '@/constants/navigation.constant'
import { ADMIN, USER } from '@/constants/roles.constant'
import type { NavigationTree } from '@/@types/navigation'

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
                authority: [ADMIN, USER],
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
                        authority: [ADMIN, USER],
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
                        title: 'Client Company',
                        translateKey: 'nav.conceptsOrganization.clientCompany',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [ADMIN, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsOrganization.clientCompanyDesc',
                                label: 'Manage your client companies',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'concepts.organization.client-location',
                        path: `${CONCEPTS_PREFIX_PATH}/organization/client-location`,
                        title: 'Client Location',
                        translateKey: 'nav.conceptsOrganization.clientLocation',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [ADMIN, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsOrganization.clientLocationDesc',
                                label: 'Manage your client locations',
                            },
                        },
                        subMenu: [],
                    },
                    {
                        key: 'concepts.organization.client-sub-location',
                        path: `${CONCEPTS_PREFIX_PATH}/organization/client-sub-location`,
                        title: 'Client SubLocation',
                        translateKey:
                            'nav.conceptsOrganization.clientSubLocation',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [ADMIN, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsOrganization.clientSubLocationDesc',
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
                authority: [ADMIN, USER],
                meta: {
                    description: {
                        translateKey: 'nav.projectsDesc',
                        label: 'Manage your projects',
                    },
                },
                subMenu: [],
            },

            // User Module ---------------------------------------------------------
            {
                key: 'concepts.users',
                path: `${CONCEPTS_PREFIX_PATH}/users`,
                title: 'Users',
                translateKey: 'nav.users',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [ADMIN, USER],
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
                authority: [ADMIN, USER],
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
                authority: [ADMIN, USER],
                meta: {
                    description: {
                        translateKey: 'nav.ipAddressesDesc',
                        label: 'Manage your IP addresses',
                    },
                },
                subMenu: [],
            },

            // Other Modules ----------------------------------------------
            // {
            //     key: 'concepts.customers',
            //     path: '',
            //     title: 'Customers',
            //     translateKey: 'nav.conceptsCustomers.customers',
            //     icon: '',
            //     type: NAV_ITEM_TYPE_COLLAPSE,
            //     authority: [ADMIN, USER],
            //     meta: {
            //         description: {
            //             translateKey: 'nav.conceptsCustomers.customersDesc',
            //             label: 'Customer management',
            //         },
            //     },
            //     subMenu: [
            //         {
            //             key: 'concepts.customers.customerList',
            //             path: `${CONCEPTS_PREFIX_PATH}/customers/customer-list`,
            //             title: 'Customer List',
            //             translateKey: 'nav.conceptsCustomers.customerList',
            //             icon: '',
            //             type: NAV_ITEM_TYPE_ITEM,
            //             authority: [ADMIN, USER],
            //             meta: {
            //                 description: {
            //                     translateKey:
            //                         'nav.conceptsCustomers.customerListDesc',
            //                     label: 'List of all customers',
            //                 },
            //             },
            //             subMenu: [],
            //         },
            //         {
            //             key: 'concepts.customers.customerEdit',
            //             path: `${CONCEPTS_PREFIX_PATH}/customers/customer-edit/1`,
            //             title: 'Customer Edit',
            //             translateKey: 'nav.conceptsCustomers.customerEdit',
            //             icon: '',
            //             type: NAV_ITEM_TYPE_ITEM,
            //             authority: [ADMIN, USER],
            //             meta: {
            //                 description: {
            //                     translateKey:
            //                         'nav.conceptsCustomers.customerEditDesc',
            //                     label: 'Edit customer info',
            //                 },
            //             },
            //             subMenu: [],
            //         },
            //         {
            //             key: 'concepts.customers.customerCreate',
            //             path: `${CONCEPTS_PREFIX_PATH}/customers/customer-create`,
            //             title: 'Customer Create',
            //             translateKey: 'nav.conceptsCustomers.customerCreate',
            //             icon: '',
            //             type: NAV_ITEM_TYPE_ITEM,
            //             authority: [ADMIN, USER],
            //             meta: {
            //                 description: {
            //                     translateKey:
            //                         'nav.conceptsCustomers.customerCreateDesc',
            //                     label: 'Add a new customer',
            //                 },
            //             },
            //             subMenu: [],
            //         },
            //         {
            //             key: 'concepts.customers.customerDetails',
            //             path: `${CONCEPTS_PREFIX_PATH}/customers/customer-details/1`,
            //             title: 'Customer Details',
            //             translateKey: 'nav.conceptsCustomers.customerDetails',
            //             icon: '',
            //             type: NAV_ITEM_TYPE_ITEM,
            //             authority: [ADMIN, USER],
            //             meta: {
            //                 description: {
            //                     translateKey:
            //                         'nav.conceptsCustomers.customerDetailsDesc',
            //                     label: 'Detailed customer info',
            //                 },
            //             },
            //             subMenu: [],
            //         },
            //     ],
            // },

            {
                key: 'concepts.account',
                path: '',
                title: 'Account',
                translateKey: 'nav.conceptsAccount.account',
                icon: '',
                type: NAV_ITEM_TYPE_COLLAPSE,
                authority: [ADMIN, USER],
                meta: {
                    description: {
                        translateKey: 'nav.conceptsAccount.accountDesc',
                        label: 'Account settings and info',
                    },
                },
                subMenu: [
                    // {
                    //     key: 'concepts.account.settings',
                    //     path: `${CONCEPTS_PREFIX_PATH}/account/settings`,
                    //     title: 'Settings',
                    //     translateKey: 'nav.conceptsAccount.settings',
                    //     icon: '',
                    //     type: NAV_ITEM_TYPE_ITEM,
                    //     authority: [ADMIN, USER],
                    //     meta: {
                    //         description: {
                    //             translateKey:
                    //                 'nav.conceptsAccount.settingsDesc',
                    //             label: 'Configure your settings',
                    //         },
                    //     },
                    //     subMenu: [],
                    // },
                    {
                        key: 'concepts.account.activityLog',
                        path: `${CONCEPTS_PREFIX_PATH}/account/activity-log`,
                        title: 'Activity log',
                        translateKey: 'nav.conceptsAccount.activityLog',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [ADMIN, USER],
                        meta: {
                            description: {
                                translateKey:
                                    'nav.conceptsAccount.activityLogDesc',
                                label: 'View recent activities',
                            },
                        },
                        subMenu: [],
                    },
                ],
            },
            {
                key: 'concepts.calendar',
                path: `${CONCEPTS_PREFIX_PATH}/calendar`,
                title: 'Calendar',
                translateKey: 'nav.calendar',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [ADMIN, USER],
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
                path: `${CONCEPTS_PREFIX_PATH}/file-manager`,
                title: 'File Manager',
                translateKey: 'nav.fileManager',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [ADMIN, USER],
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
                path: `${CONCEPTS_PREFIX_PATH}/mail`,
                title: 'Mail',
                translateKey: 'nav.mail',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [ADMIN, USER],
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
                path: `${CONCEPTS_PREFIX_PATH}/chat`,
                title: 'Chat',
                translateKey: 'nav.chat',
                icon: '',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [ADMIN, USER],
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
                authority: [ADMIN, USER],
                meta: {
                    description: {
                        translateKey: 'nav.conceptsAi.aiDesc',
                        label: 'AI tools and resources',
                    },
                },
                subMenu: [
                    {
                        key: 'concepts.ai.chat',
                        path: `${CONCEPTS_PREFIX_PATH}/ai/chat`,
                        title: 'Chat',
                        translateKey: 'nav.conceptsAi.chat',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [ADMIN, USER],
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
                        path: `${CONCEPTS_PREFIX_PATH}/ai/image`,
                        title: 'Image',
                        translateKey: 'nav.conceptsAi.image',
                        icon: '',
                        type: NAV_ITEM_TYPE_ITEM,
                        authority: [ADMIN, USER],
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
