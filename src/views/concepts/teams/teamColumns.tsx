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
    taskAssignPermission?: boolean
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
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <PermissionCheck module="users" action="edit">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onEdit(data)}
                                >
                                    <TbPencil />
                                </button>
                            </PermissionCheck>
                        )}

                        {onView && (
                            <PermissionCheck module="users" action="view">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
                                </button>
                            </PermissionCheck>
                        )}

                        {onCopy && (
                            <PermissionCheck module="users" action="add">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onCopy(data)}
                                >
                                    <TbCopy />
                                </button>
                            </PermissionCheck>
                        )}
                    </div>
                )
            },
        },
        {
            header: 'Team No.',
            accessorKey: 'teamNo',
        },
        {
            header: 'Team Name',
            accessorKey: 'teamName',
        },
        {
            header: 'Email',
            accessorKey: 'email',
        },
        {
            header: 'Phone',
            accessorKey: 'phone',
        },
        {
            header: 'Task Assign',
            accessorKey: 'taskAssignPermission',
            cell: ({ row }) => (row.original.taskAssignPermission ? 'Yes' : 'No'),
        },
        {
            header: 'Client Group',
            accessorKey: 'groupName',
        },
        {
            header: 'Company',
            accessorKey: 'companyName',
        },
        {
            header: 'Location',
            accessorKey: 'locationName',
        },
        {
            header: 'SubLocation',
            accessorKey: 'subLocationName',
        },
        {
            header: 'Status',
            accessorKey: 'status',
        },
        {
            header: 'Login Method',
            accessorKey: 'loginMethod',
        },
        {
            header: 'Remark',
            accessorKey: 'remark',
        },
    ]
}
