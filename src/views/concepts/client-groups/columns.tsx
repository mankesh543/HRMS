import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbTrash, TbCopy } from 'react-icons/tb'
import Badge from '@/components/ui/Badge'
import type { ColumnDef } from '@/components/shared/DataTable'
import type { ClientGroup } from '@/services/ClientGroupService'

/* ================= ACTION HANDLERS ================= */

type ClientGroupTableActions = {
    onEdit?: (row: ClientGroup) => void
    onView?: (row: ClientGroup) => void
    onCopy?: (row: ClientGroup) => void
    onDelete?: (row: ClientGroup) => void
}

/* ================= COLUMN FACTORY ================= */

export const clientGroupColumns = (
    actions: ClientGroupTableActions
): ColumnDef<ClientGroup>[] => {
    const { onEdit, onView, onCopy, onDelete } = actions

    return [
        {
            id: 'actions',
            header: 'Action',
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onView && (
                            <Tooltip title="View">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
                                </button>
                            </Tooltip>
                        )}

                        {onEdit && (
                            <Tooltip title="Edit">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onEdit(data)}
                                >
                                    <TbPencil />
                                </button>
                            </Tooltip>
                        )}

                        {onCopy && (
                            <Tooltip title="Copy">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onCopy(data)}
                                >
                                    <TbCopy />
                                </button>
                            </Tooltip>
                        )}

                        {onDelete && (
                            <Tooltip title="Delete">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-red-500"
                                    onClick={() => onDelete(data)}
                                >
                                    <TbTrash />
                                </button>
                            </Tooltip>
                        )}
                    </div>
                )
            },
        },
        {
            header: '#',
            cell: ({ row }) => row.index + 1,
        },
        {
            header: 'Group No',
            accessorKey: 'groupNo',
        },
        {
            header: 'Group Name',
            accessorKey: 'groupName',
        },
        {
            header: 'Group Code',
            accessorKey: 'groupCode',
        },
        {
            header: 'Country',
            accessorKey: 'country',
        },
        {
            header: 'Status',
            accessorKey: 'status',
            cell: ({ row }) => {
                const status = row.original.status
                return (
                    <Badge
                        className={
                            status === 'ACTIVE'
                                ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-100'
                                : 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-100'
                        }
                    >
                        {status}
                    </Badge>
                )
            },
        },
        {
            header: 'Remark',
            accessorKey: 'remark',
            cell: ({ row }) => {
                const remark = row.original.remark
                return remark || '-'
            },
        },
    ]
}
