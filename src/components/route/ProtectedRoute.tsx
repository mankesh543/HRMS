import appConfig from '@/configs/app.config'
import { REDIRECT_URL_KEY } from '@/constants/app.constant'
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/auth'

const { unAuthenticatedEntryPath } = appConfig

const ProtectedRoute = () => {
    const { authenticated, authStep } = useAuth()

    const pathName = location.pathname
    const getPathName =
        pathName === '/' ? '' : `?${REDIRECT_URL_KEY}=${pathName}`

    /**
     * 🔐 Rule:
     * - User must be logged in
     * - OTP must be verified
     *
     * Authority / roles are NOT checked here
     */
    if (!authenticated || authStep !== 'AUTHENTICATED') {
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
