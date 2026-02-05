import { lazy } from 'react'
import dashboardsRoute from './dashboardsRoute'
import workspaceRoute from './workspaceRoute'
import authRoute from './authRoute'
import othersRoute from './othersRoute'
import type { Routes } from '@/@types/routes'

export const publicRoutes: Routes = [
    ...authRoute,
    {
        key: 'shareTarget',
        path: '/share-target',
        component: lazy(() => import('@/views/others/ShareTarget')),
        authority: [],
        meta: {
            layout: 'blank',
            pageContainerType: 'gutterless',
        },
    },
]

export const protectedRoutes: Routes = [
    ...dashboardsRoute,
    ...workspaceRoute,
    ...othersRoute,
]
