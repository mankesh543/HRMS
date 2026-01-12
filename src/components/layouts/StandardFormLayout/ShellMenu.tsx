import Menu from '@/components/ui/Menu'
import ScrollBar from '@/components/ui/ScrollBar'
import {
    TbUserSquare,
    // TbLock,
} from 'react-icons/tb'
import type { ReactNode } from 'react'

const { MenuItem } = Menu

export type ShellView = 'profile' | 'security'

const menuList: { label: string; value: ShellView; icon: ReactNode }[] = [
    { label: 'General', value: 'profile', icon: <TbUserSquare /> },
    // { label: 'Security', value: 'security', icon: <TbLock /> },
]

interface ShellMenuProps {
    activeView?: ShellView
    onSelect?: (view: ShellView) => void
}

const ShellMenu = ({ activeView = 'profile', onSelect }: ShellMenuProps) => {
    return (
        <div className="flex flex-col justify-between h-full">
            <ScrollBar className="h-full overflow-y-auto">
                <Menu className="mx-2 mb-10">
                    {menuList.map((menu) => (
                        <MenuItem
                            key={menu.value}
                            eventKey={menu.value}
                            className={`mb-2 ${
                                activeView === menu.value
                                    ? 'bg-gray-100 dark:bg-gray-700'
                                    : ''
                            }`}
                            isActive={activeView === menu.value}
                            onSelect={() => onSelect?.(menu.value)}
                        >
                            <span className="text-2xl ltr:mr-2 rtl:ml-2">
                                {menu.icon}
                            </span>
                            <span>{menu.label}</span>
                        </MenuItem>
                    ))}
                </Menu>
            </ScrollBar>
        </div>
    )
}

export default ShellMenu
