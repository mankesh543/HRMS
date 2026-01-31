import ProtectedRoute from './ProtectedRoute'
import PublicRoute from './PublicRoute'
import AuthorityGuard from './AuthorityGuard'
import AppRoute from './AppRoute'
import PageContainer from '@/components/template/PageContainer'
import Loading from '@/components/shared/Loading'
import { protectedRoutes, publicRoutes } from '@/configs/routes.config'
import appConfig from '@/configs/app.config'
import { useAuth } from '@/auth'
import { Routes, Route, Navigate } from 'react-router'
import type { LayoutType } from '@/@types/theme'

interface ViewsProps {
    pageContainerType?: 'default' | 'gutterless' | 'contained'
    layout?: LayoutType
}

type AllRoutesProps = ViewsProps

const { authenticatedEntryPath, unAuthenticatedEntryPath } = appConfig

const AllRoutes = (props: AllRoutesProps) => {
    const { user, authenticated, loading } = useAuth()

    if (loading) {
        return <Loading loading={true} className="h-screen w-full" />
    }

    return (
        <Routes>
            {/* ROOT AUTO REDIRECT */}
            <Route
                path="/"
                element={
                    <Navigate
                        replace
                        to={authenticated ? authenticatedEntryPath : unAuthenticatedEntryPath}
                    />
                }
            />

            {/* PUBLIC ROUTES */}
            <Route element={<PublicRoute />}>
                {publicRoutes.map((route) => (
                    <Route
                        key={route.path}
                        path={route.path}
                        element={
                            <AppRoute
                                routeKey={route.key}
                                component={route.component}
                                {...route.meta}
                            />
                        }
                    />
                ))}
            </Route>

            {/* PROTECTED ROUTES */}
            <Route element={<ProtectedRoute />}>
                {authenticated &&
                    user &&
                    protectedRoutes.map((route, index) => (
                        <Route
                            key={route.key + index}
                            path={route.path}
                            element={
                                <AuthorityGuard
                                    userAuthority={user.authority}
                                    authority={route.authority}
                                    module={route.module}
                                >
                                    <PageContainer {...props} {...route.meta}>
                                        <AppRoute
                                            routeKey={route.key}
                                            component={route.component}
                                            {...route.meta}
                                        />
                                    </PageContainer>
                                </AuthorityGuard>
                            }
                        />
                    ))}
            </Route>

            {/* FALLBACK */}
            <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
    )
}

export default AllRoutes
