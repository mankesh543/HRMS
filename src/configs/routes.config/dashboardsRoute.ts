import { lazy } from 'react'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import { ADMIN, USER, SUPER_ADMIN, MANAGER, HR } from '@/constants/roles.constant'
import type { Routes } from '@/@types/routes'

const dashboardsRoute: Routes = [
    /* ================= DASHBOARDS ================= */

    {
        key: 'dashboard.ecommerce',
        path: `${DASHBOARDS_PREFIX_PATH}/ecommerce`,
        component: lazy(() => import('@/views/dashboards/EcommerceDashboard')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.project',
        path: `${DASHBOARDS_PREFIX_PATH}/project`,
        component: lazy(() => import('@/views/dashboards/ProjectDashboard')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },

]

export default dashboardsRoute
