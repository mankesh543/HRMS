import { lazy } from 'react'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import { ADMIN, USER, SUPER_ADMIN, MANAGER, HR } from '@/constants/roles.constant'
import type { Routes } from '@/@types/routes'

const dashboardsRoute: Routes = [
    /* ================= DASHBOARDS ================= */

    {
        key: 'dashboard.overview',
        path: `${DASHBOARDS_PREFIX_PATH}/overview`,
        component: lazy(() => import('@/views/dashboards/OverviewDashboard')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.myPending',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/my-pending`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/myPendingTask/MyPendingTaskTable')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.myPending.create',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/my-pending/:mode`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/myPendingTask/MyPendingTaskFormPage')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.myPending.edit',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/my-pending/:mode/:id`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/myPendingTask/MyPendingTaskFormPage')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.teamPending',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/team-pending`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/teamPendingTask/TeamPendingTaskTable')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.teamPending.create',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/team-pending/:mode`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/teamPendingTask/TeamPendingTaskFormPage')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.teamPending.edit',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/team-pending/:mode/:id`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/teamPendingTask/TeamPendingTaskFormPage')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.myCompleted',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/my-completed`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/myCompletedTask/MyCompletedTaskTable')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.teamCompleted',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/team-completed`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/teamCompletedTask/TeamCompletedTaskTable')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.reviewMy',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/review-my`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/reviewMyTask/ReviewMyTaskTable')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.taskBoard.tasks.reviewTeam',
        path: `${DASHBOARDS_PREFIX_PATH}/task-board/tasks/review-team`,
        component: lazy(() => import('@/views/dashboards/TaskBoardDashboard/tasks/reviewTeamTask/ReviewTeamTaskTable')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },

]

export default dashboardsRoute
