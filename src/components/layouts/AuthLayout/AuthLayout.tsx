import { useMemo, lazy } from 'react'
import type { CommonProps } from '@/@types/common'
import type { LazyExoticComponent, JSX } from 'react'

type LayoutType = 'simple' | 'split' | 'side'

type Layouts = Record<
    LayoutType,
    LazyExoticComponent<<T extends CommonProps>(props: T) => JSX.Element>
>

// Determine layout type based on current day of the week
const layoutOrder: LayoutType[] = ['simple', 'split', 'side']
const currentLayoutType: LayoutType =
    layoutOrder[new Date().getDay() % layoutOrder.length] 

const layouts: Layouts = {
    simple: lazy(() => import('./Simple')),
    split: lazy(() => import('./Split')),
    side: lazy(() => import('./Side')),
}

const AuthLayout = ({ children }: CommonProps) => {
    const Layout = useMemo(() => layouts[currentLayoutType], [])
    return <Layout>{children}</Layout>
}

export default AuthLayout
