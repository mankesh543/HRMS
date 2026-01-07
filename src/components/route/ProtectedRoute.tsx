import appConfig from '@/configs/app.config'
import { REDIRECT_URL_KEY } from '@/constants/app.constant'
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/auth'

const { unAuthenticatedEntryPath } = appConfig

const ProtectedRoute = () => {
    const { authenticated, authStep, user } = useAuth()

    const pathName = location.pathname
    const getPathName =
        pathName === '/' ? '' : `?${REDIRECT_URL_KEY}=${pathName}`

    /**
     * ✅ ALLOW protected routes ONLY when:
     * - authenticated === true
     * - authStep === AUTHENTICATED
     * - user exists
     * - user.authority exists and is NOT empty
     */
    if (
        !authenticated ||
        authStep !== 'AUTHENTICATED' ||
        !user ||
        !Array.isArray(user.authority) ||
        user.authority.length === 0
    ) {
        return (
            <Navigate
                replace
                to={`${unAuthenticatedEntryPath}${getPathName}`}
            />
        )
    }

    return <Outlet />
}

export default ProtectedRoute
