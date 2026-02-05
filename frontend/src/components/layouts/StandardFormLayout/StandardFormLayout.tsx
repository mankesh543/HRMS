import { ReactNode } from 'react'
import AdaptiveCard from '@/components/shared/AdaptiveCard'
import useResponsive from '@/utils/hooks/useResponsive'
import ShellMenu, { ShellView, ShellMenuItem } from './ShellMenu'
import { TbArrowLeft } from 'react-icons/tb'
import Button from '@/components/ui/Button'
import { useNavigate } from 'react-router-dom'
import ToggleDrawer from '@/components/shared/ToggleDrawer'

interface StandardFormLayoutProps {
    title?: string
    children: ReactNode
    activeView?: ShellView
    onViewChange?: (view: ShellView) => void
    mode?: string
    onBack?: () => void
    showSidebar?: boolean
    sideNavItems?: ShellMenuItem[]
}

const StandardFormLayout = ({
    title,
    children,
    activeView = 'profile',
    onViewChange,
    mode,
    onBack,
    showSidebar = true,
    sideNavItems
}: StandardFormLayoutProps) => {
    const { larger } = useResponsive()
    const navigate = useNavigate()

    return (
        <div>
            <div className="bg-[#f5f5f5] w-full  mb-[16px] flex items-center justify-between">
                {mode && (
                    <div className="flex items-center gap-4">
                        <Button
                            shape="circle"
                            variant="plain"
                            size="sm"
                            icon={<TbArrowLeft className="text-xl" />}
                            onClick={() => onBack ? onBack() : navigate(-1)}
                        />
                        <h3 className="text-[#171717] text-xl font-bold">
                            {mode.charAt(0).toUpperCase() + mode.slice(1)}
                        </h3>
                    </div>
                )}
            </div>
            <AdaptiveCard>
                <div className="flex flex-auto">
                    {larger.lg && showSidebar && (
                        <div className="w-[200px] xl:w-[280px]">
                            <ShellMenu
                                activeView={activeView}
                                onSelect={onViewChange}
                                items={sideNavItems}
                            />
                        </div>
                    )}
                    <div className="xl:ltr:pl-6 xl:rtl:pr-6 flex-1 py-2">
                        {!larger.lg && sideNavItems && (
                            <div className="mb-4 flex justify-between items-center">
                                <ToggleDrawer
                                    placement="left"
                                    title="Menu"
                                    bodyClass="p-0"
                                >
                                    <ShellMenu
                                        activeView={activeView}
                                        onSelect={onViewChange}
                                        items={sideNavItems}
                                    />
                                </ToggleDrawer>
                            </div>
                        )}
                        {title && <h3 className="mb-4 text-xl">{title}</h3>}

                        {children}
                    </div>
                </div>
            </AdaptiveCard>
        </div>
    )
}

export default StandardFormLayout
