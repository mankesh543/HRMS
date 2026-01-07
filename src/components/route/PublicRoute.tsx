import { Navigate, Outlet } from 'react-router'
import appConfig from '@/configs/app.config'
import { useAuth } from '@/auth'

const { authenticatedEntryPath } = appConfig

const PublicRoute = () => {
    const { authenticated, authStep } = useAuth()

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
