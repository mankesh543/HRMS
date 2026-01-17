import { useMemo, lazy } from 'react'
import type { CommonProps } from '@/@types/common'
import type { LazyExoticComponent, JSX } from 'react'

type LayoutType = 'simple' | 'split' | 'side'

type Layouts = Record<
    LayoutType,
    LazyExoticComponent<<T extends CommonProps>(props: T) => JSX.Element>
>

// Determine layout selection based on unique day index to ensure strict rotation
// Uses epoch days so it never repeats the same layout twice in a row (unlike getDay() which repeats on Sat->Sun)
const layoutOrder: LayoutType[] = ['simple', 'split', 'side']

const layouts: Layouts = {
    simple: lazy(() => import('./Simple')),
    split: lazy(() => import('./Split')),
    side: lazy(() => import('./Side')),
}

const AuthLayout = ({ children }: CommonProps) => {
    const Layout = useMemo(() => {
        const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24))
        const layoutType = layoutOrder[dayIndex % layoutOrder.length]
        return layouts[layoutType]
    }, [])

    return <Layout>{children}</Layout>
}

export default AuthLayout
