import { lazy } from 'react'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import { ADMIN, USER } from '@/constants/roles.constant'
import type { Routes } from '@/@types/routes'

const dashboardsRoute: Routes = [
    {
        key: 'dashboard.ecommerce',
        path: `${DASHBOARDS_PREFIX_PATH}/ecommerce`,
        component: lazy(() => import('@/views/dashboards/EcommerceDashboard')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    // Project Dashboard Route
    {
        key: 'dashboard.project',
        path: `${DASHBOARDS_PREFIX_PATH}/project`,
        component: lazy(() => import('@/views/dashboards/ProjectDashboard')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    // Project Dashboard - Tasks Routes
    {
        key: 'dashboard.project.tasks.myCompletedTasks',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/myCompletedTasks`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myCompletedTask/MyCompletedTaskTable'),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'dashboard.project.tasks.myPendingTasks',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/myPendingTasks`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myPendingTask/MyPendingTaskTable'),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'dashboard.project.tasks.teamCompletedTasks',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/teamCompletedTasks`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamCompletedTask/TeamCompletedTaskTable'),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'dashboard.project.tasks.teamPendingTasks',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/teamPendingTasks`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamPendingTask/TeamPendingTaskTable'),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'dashboard.project.tasks.reviewTeamTasks',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/reviewTeamTasks`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewTeamTask/ReviewTeamTaskTable'),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'dashboard.project.tasks.reviewMyTasks',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/reviewMyTasks`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewMyTask/ReviewMyTaskTable'),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    // Project Dashboard - Task Form Route
    {
        key: 'dashboard.project.tasks.form',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/:mode/:id?`,
        component: lazy(
            () => import('@/views/dashboards/ProjectDashboard/TaskFormPage'),
        ),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },

    {
        key: 'dashboard.marketing',
        path: `${DASHBOARDS_PREFIX_PATH}/marketing`,
        component: lazy(() => import('@/views/dashboards/MarketingDashboard')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
        },
    },
    {
        key: 'dashboard.analytic',
        path: `${DASHBOARDS_PREFIX_PATH}/analytic`,
        component: lazy(() => import('@/views/dashboards/AnalyticDashboard')),
        authority: [ADMIN, USER],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },
]

export default dashboardsRoute
