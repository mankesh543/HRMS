import appConfig from '@/configs/app.config'
import { REDIRECT_URL_KEY } from '@/constants/app.constant'
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/auth'
import Loading from '@/components/shared/Loading'

const { unAuthenticatedEntryPath } = appConfig

const ProtectedRoute = () => {
    const { authenticated, authStep, loading } = useAuth()

    const pathName = location.pathname
    const getPathName =
        pathName === '/' ? '' : `?${REDIRECT_URL_KEY}=${pathName}`

    if (loading) {
        return <Loading loading={true} className="h-screen w-full" />
    }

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
