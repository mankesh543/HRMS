import { lazy } from 'react'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import { ADMIN, USER } from '@/constants/roles.constant'
import type { Routes } from '@/@types/routes'

const dashboardsRoute: Routes = [
    /* ================= DASHBOARDS ================= */

    {
        key: 'dashboard.overview',
        path: `${DASHBOARDS_PREFIX_PATH}/overview`,
        component: lazy(() => import('@/views/dashboards/OverviewDashboard')),
        authority: [],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard')),
        authority: [],
        meta: { pageContainerType: 'contained' },
    },
]

export default dashboardsRoute
