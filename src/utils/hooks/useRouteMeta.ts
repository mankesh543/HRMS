import { useMemo } from 'react'
import { useRouteKeyStore } from '@/store/routeKeyStore'
import { protectedRoutes } from '@/configs/routes.config'
import type { Meta } from '@/@types/routes'

const useRouteMeta = () => {
    const currentRouteKey = useRouteKeyStore((state) => state.currentRouteKey)

    const meta = useMemo(() => {
        const findRouteMeta = (key: string): Meta | undefined => {
            const route = protectedRoutes.find((r) => r.key === key)
            return route?.meta
        }

        return findRouteMeta(currentRouteKey)
    }, [currentRouteKey])

    return meta
}

export default useRouteMeta
