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
        key: 'dashboard.marketing',
        path: `${DASHBOARDS_PREFIX_PATH}/marketing`,
        component: lazy(() => import('@/views/dashboards/MarketingDashboard')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'dashboard.analytic',
        path: `${DASHBOARDS_PREFIX_PATH}/analytic`,
        component: lazy(() => import('@/views/dashboards/AnalyticDashboard')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: {
            pageContainerType: 'contained',
            pageBackgroundType: 'plain',
        },
    },

    /* ================= PROJECT → TASKS ================= */

    {
        key: 'dashboard.project',
        path: `${DASHBOARDS_PREFIX_PATH}/project`,
        component: lazy(() => import('@/views/dashboards/ProjectDashboard')),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },

    /* -------- MY PENDING -------- */
    {
        key: 'concepts.project.tasks.myPending',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-pending`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myPendingTask/MyPendingTaskTable'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.myPending.create',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-pending/create`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myPendingTask/MyPendingTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.myPending.view',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-pending/view/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myPendingTask/MyPendingTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.myPending.edit',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-pending/edit/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myPendingTask/MyPendingTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },

    /* -------- MY COMPLETED -------- */
    {
        key: 'concepts.project.tasks.myCompleted',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-completed`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myCompletedTask/MyCompletedTaskTable'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.myCompleted.create',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-completed/create`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myCompletedTask/MyCompletedTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.myCompleted.view',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-completed/view/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myCompletedTask/MyCompletedTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.myCompleted.edit',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/my-completed/edit/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/myCompletedTask/MyCompletedTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },

    /* -------- TEAM PENDING -------- */
    {
        key: 'concepts.project.tasks.teamPending',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamPendingTask/TeamPendingTaskTable'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.teamPending.create',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending/create`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamPendingTask/TeamPendingTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.teamPending.view',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending/view/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamPendingTask/TeamPendingTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.teamPending.edit',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-pending/edit/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamPendingTask/TeamPendingTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },

    /* -------- TEAM COMPLETED -------- */
    {
        key: 'concepts.project.tasks.teamCompleted',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-completed`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamCompletedTask/TeamCompletedTaskTable'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.teamCompleted.create',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-completed/create`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamCompletedTask/TeamCompletedTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.teamCompleted.view',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-completed/view/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamCompletedTask/TeamCompletedTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.teamCompleted.edit',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/team-completed/edit/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/teamCompletedTask/TeamCompletedTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },

    /* -------- REVIEW MY -------- */
    {
        key: 'concepts.project.tasks.reviewMy',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-my`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewMyTask/ReviewMyTaskTable'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.reviewMy.create',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-my/create`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewMyTask/ReviewMyTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.reviewMy.view',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-my/view/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewMyTask/ReviewMyTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.reviewMy.edit',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-my/edit/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewMyTask/ReviewMyTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },

    /* -------- REVIEW TEAM -------- */
    {
        key: 'concepts.project.tasks.reviewTeam',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-team`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewTeamTask/ReviewTeamTaskTable'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.reviewTeam.create',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-team/create`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewTeamTask/ReviewTeamTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.reviewTeam.view',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-team/view/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewTeamTask/ReviewTeamTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
    {
        key: 'concepts.project.tasks.reviewTeam.edit',
        path: `${DASHBOARDS_PREFIX_PATH}/project/tasks/review-team/edit/:id`,
        component: lazy(
            () =>
                import('@/views/dashboards/ProjectDashboard/tasks/reviewTeamTask/ReviewTeamTaskFormPage'),
        ),
        authority: [SUPER_ADMIN, ADMIN, MANAGER, HR, USER],
        meta: { pageContainerType: 'contained' },
    },
]

export default dashboardsRoute
