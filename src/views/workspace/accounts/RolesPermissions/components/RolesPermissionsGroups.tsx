import Button from '@/components/ui/Button'
import { useRolePermissionsStore } from '../store/rolePermissionsStore'
import UsersAvatarGroup from '@/components/shared/UsersAvatarGroup'
import { TbArrowRight, TbEye } from 'react-icons/tb'
import type { Roles } from '../types'

type RolesPermissionsGroupsProps = {
    roleList: Roles
}

const RolesPermissionsGroups = ({ roleList }: RolesPermissionsGroupsProps) => {
    const { setSelectedRole, setRoleDialog } = useRolePermissionsStore()

    const isAdminRoleName = (name?: string) => {
        if (!name) return false
        const normalized = name.trim().replace(/\s+/g, '_').toUpperCase()
        return normalized === 'ADMIN' || normalized === 'SUPER_ADMIN'
    }

    const handleEditRoleClick = (id: string) => {
        setSelectedRole(id)
        setRoleDialog({
            type: 'edit',
            open: true,
        })
    }

    const handleViewRoleClick = (id: string) => {
        setSelectedRole(id)
        setRoleDialog({
            type: 'view',
            open: true,
        })
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {roleList.map((role) => {
                const isSystemRole = isAdminRoleName(role.name)
                return (
                    <div
                        key={role.id}
                        className="flex flex-col justify-between rounded-2xl p-5 bg-gray-100 dark:bg-gray-700 min-h-[140px]"
                    >
                        <div className="flex items-center justify-between">
                            <h6 className="font-bold">{role.name}</h6>
                        </div>
                        <p className="mt-2">{role.description}</p>
                        <div className="flex items-center justify-between mt-4">
                            <div className="flex flex-col">
                                <div className="-ml-2">
                                    <UsersAvatarGroup
                                        avatarProps={{
                                            className:
                                                'cursor-pointer -mr-2 border-2 border-white dark:border-gray-500',
                                            size: 28,
                                        }}
                                        avatarGroupProps={{ maxCount: 3 }}
                                        chained={false}
                                        users={role.users}
                                    />
                                </div>
                            </div>
                            <div className="w-full flex justify-between">
                                <Button
                                    variant="plain"
                                    size="sm"
                                    className="py-0 h-auto"
                                    onClick={() => handleViewRoleClick(role.id)}
                                >
                                    View role
                                </Button>
                                {!isSystemRole && (
                                    <Button
                                        variant="plain"
                                        size="sm"
                                        className="py-0 h-auto"
                                        icon={<TbArrowRight />}
                                        iconAlignment="end"
                                        onClick={() => handleEditRoleClick(role.id)}
                                    >
                                        Edit role
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

export default RolesPermissionsGroups
