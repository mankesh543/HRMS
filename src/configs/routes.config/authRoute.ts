import { lazy } from 'react'
import type { Routes } from '@/@types/routes'

/**
 * Public authentication routes
 * --------------------------------
 * NestJS based auth:
 * Email + Password + OTP + IP
 *
 * NOTE:
 * - authority: [] means public route
 * - Role check is NOT applied here
 */
const authRoute: Routes = [
    {
        key: 'signIn',
        path: '/sign-in',
        component: lazy(() => import('@/views/auth/SignIn')),
        authority: [],
    },
    {
        key: 'adminSetup',
        path: '/admin-setup',
        component: lazy(() => import('@/views/auth/AdminSetup')),
        authority: [],
    },
    {
        key: 'otpVerification',
        path: '/otp-verification',
        component: lazy(() => import('@/views/auth/OtpVerification')),
        authority: [],
    },

    /**
     * Below routes are OPTIONAL for Task Manager
     * Enable only when backend supports them
     */

    {
        key: 'forgotPassword',
        path: '/forgot-password',
        component: lazy(() => import('@/views/auth/ForgotPassword')),
        authority: [],
    },
    {
        key: 'resetPassword',
        path: '/reset-password',
        component: lazy(() => import('@/views/auth/ResetPassword')),
        authority: [],
    },
    {
        key: 'setPassword',
        path: '/set-password',
        component: lazy(() => import('@/views/auth/SetPassword')),
        authority: [],
    },
]

export default authRoute


