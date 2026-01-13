import { ReactNode } from 'react'
import AdaptiveCard from '@/components/shared/AdaptiveCard'
import useResponsive from '@/utils/hooks/useResponsive'
import ShellMenu, { ShellView } from './ShellMenu'

interface StandardFormLayoutProps {
    title?: string
    children: ReactNode
    activeView?: ShellView
    onViewChange?: (view: ShellView) => void
}

const StandardFormLayout = ({
    title,
    children,
    activeView = 'profile',
    onViewChange
}: StandardFormLayoutProps) => {
    const { larger } = useResponsive()

    return (
        <AdaptiveCard className="h-full">
            <div className="flex flex-auto h-full">
                {larger.lg && (
                    <div className="w-[200px] xl:w-[280px]">
                        <ShellMenu activeView={activeView} onSelect={onViewChange} />
                    </div>
                )}
                <div className="xl:ltr:pl-6 xl:rtl:pr-6 flex-1 py-2">
                    {title && <h3 className="mb-4 text-xl">{title}</h3>}
                    {children}
                </div>
            </div>
        </AdaptiveCard>
    )
}

export default StandardFormLayout
