import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import {
    NAV_ITEM_TYPE_TITLE,
    NAV_ITEM_TYPE_ITEM,
} from '@/constants/navigation.constant'
import { ADMIN, USER, SUPER_ADMIN, MANAGER, HR } from '@/constants/roles.constant'
import type { NavigationTree } from '@/@types/navigation'

const dashboardsNavigationConfig: NavigationTree[] = [
    {
        key: 'dashboard',
        path: '',
        title: 'Dashboard',
        translateKey: 'nav.dashboard.dashboard',
        icon: 'dashboard',
        type: NAV_ITEM_TYPE_TITLE,
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: {
            horizontalMenu: {
                layout: 'default',
            },
        },
        subMenu: [
            {
                key: 'dashboard.overview',
                path: `${DASHBOARDS_PREFIX_PATH}/overview`,
                title: 'Overview',
                translateKey: 'nav.dashboard.overview',
                icon: 'dashboardOverview',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                subMenu: [],
            },
            {
                key: 'dashboard.project',
                path: `${DASHBOARDS_PREFIX_PATH}/project`,
                title: 'Project',
                translateKey: 'nav.dashboard.project',
                icon: 'dashboardProject',
                type: NAV_ITEM_TYPE_ITEM,
                authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
                subMenu: [],
            },
            
        ],
    },
]

export default dashboardsNavigationConfig
