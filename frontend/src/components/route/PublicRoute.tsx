import { Navigate, Outlet } from 'react-router'
import appConfig from '@/configs/app.config'
import { useAuth } from '@/auth'
import Loading from '@/components/shared/Loading'

const { authenticatedEntryPath } = appConfig

const PublicRoute = () => {
    const { authenticated, authStep, loading } = useAuth()

    if (loading) {
        return <Loading loading={true} className="h-screen w-full" />
    }

    /**
     * Fully authenticated users
     * should not access public routes
     */
    if (authenticated && authStep === 'AUTHENTICATED') {
        return <Navigate replace to={authenticatedEntryPath} />
    }

    return <Outlet />
}

export default PublicRoute
