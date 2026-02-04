import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type TeamRow = {
    id: string
    teamNo: string
    teamName: string
    email?: string
    phone?: string
    role?: string
    roleName?: string
    roleId?: string
    groupName?: string
    companyName?: string
    locationName?: string
    subLocationName?: string
    status: string
    loginMethod: string
    remark?: string
}

/* ================= ACTION HANDLERS ================= */

type TeamTableActions = {
    onEdit?: (row: TeamRow) => void
    onView?: (row: TeamRow) => void
    onCopy?: (row: TeamRow) => void
}

/* ================= COLUMN FACTORY ================= */

export const teamColumns = (
    actions: TeamTableActions
): ColumnDef<TeamRow>[] => {
    const { onEdit, onView, onCopy } = actions

    return [
        {
            header: '#',
            id: 'row_index',
            cell: ({ row }) => row.index + 1,
        },
        {
            id: 'action',
            header: 'Action',
            enableSorting: false,
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <PermissionCheck module="team" action="edit">
                                <Tooltip title="Edit">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary"
                                        onClick={() => onEdit(data)}
                                    >
                                        <TbPencil />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {onView && (
                            <PermissionCheck module="team" action="view">
                                <Tooltip title="View">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary"
                                        onClick={() => onView(data)}
                                    >
                                        <TbEye />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {onCopy && (
                            <PermissionCheck module="team" action="copy">
                                <Tooltip title="Copy">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary"
                                        onClick={() => onCopy(data)}
                                    >
                                        <TbCopy />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}
                    </div>
                )
            },
        },
        {
            header: 'Team No.',
            accessorKey: 'teamNo',
            size: 120,
            cell: ({ row }) => row.original.teamNo || '-',
        },
        {
            header: 'Team',
            accessorKey: 'teamName',
            size: 180,
            enableSorting: false,
            cell: ({ row }) => row.original.teamName || '-',
        },
        {
            header: 'Email',
            accessorKey: 'email',
            size: 180,
            enableSorting: false,
            cell: ({ row }) => row.original.email || '-',
        },
        {
            header: 'Phone',
            accessorKey: 'phone',
            size: 120,
            enableSorting: false,
            cell: ({ row }) => row.original.phone || '-',
        },
        {
            header: 'Role',
            accessorKey: 'roleName',
            size: 120,
            enableSorting: false,
            cell: ({ row }) => {
                const role = row.original.roleName || row.original.role
                if (!role) return '-'
                return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()
            },
        },

        {
            header: 'Client Group',
            accessorKey: 'groupName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.groupName || '-',
        },
        {
            header: 'Company',
            accessorKey: 'companyName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.companyName || '-',
        },
        {
            header: 'Location',
            accessorKey: 'locationName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.locationName || '-',
        },
        {
            header: 'Sublocation',
            accessorKey: 'subLocationName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.subLocationName || '-',
        },
        {
            header: 'Status',
            accessorKey: 'status',
            size: 100,
            enableSorting: false,
            cell: ({ row }) => row.original.status || '-',
        },
        {
            header: 'Login Method',
            accessorKey: 'loginMethod',
            size: 120,
            enableSorting: false,
            cell: ({ row }) => row.original.loginMethod || '-',
        },
        {
            header: 'Remark',
            accessorKey: 'remark',
            size: 200,
            enableSorting: false,
            cell: ({ row }) => row.original.remark || '-',
        },
    ]
}
