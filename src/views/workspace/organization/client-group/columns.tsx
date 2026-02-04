import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type ClientGroupRow = {
    id: string
    groupNo?: string
    groupName?: string
    groupCode?: string
    country?: string
    status?: string
    remark?: string
    createdAt?: string
    updatedAt?: string
}

/* ================= ACTIONS ================= */

type ClientGroupTableActions = {
    onEdit?: (row: ClientGroupRow) => void
    onView?: (row: ClientGroupRow) => void
    onCopy?: (row: ClientGroupRow) => void
}

/* ================= COLUMNS ================= */
/* 🔒 NAME SAME */

export const clientGroupColumns = (
    actions: ClientGroupTableActions
): ColumnDef<ClientGroupRow>[] => {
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
            size: 130,
            minSize: 130,
            enableSorting: false,
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <PermissionCheck module="organization" action="edit">
                                <Tooltip title="Edit">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer"
                                        onClick={() => onEdit(data)}
                                    >
                                        <TbPencil />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {onView && (
                            <PermissionCheck module="organization" action="view">
                                <Tooltip title="View">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer"
                                        onClick={() => onView(data)}
                                    >
                                        <TbEye />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {onCopy && (
                            <PermissionCheck module="organization" action="copy">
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
            header: 'Group No.',
            id: 'groupNo',
            accessorKey: 'groupNo',
            size: 120,
            cell: ({ row }) => row.original.groupNo || '-',
        },
        {
            header: 'Client Group',
            id: 'groupName',
            accessorKey: 'groupName',
            size: 180,
            enableSorting: false,
            cell: ({ row }) => row.original.groupName || '-',
        },
        {
            header: 'Group Code',
            id: 'groupCode',
            accessorKey: 'groupCode',
            size: 120,
            cell: ({ row }) => row.original.groupCode || '-',
        },

        {
            header: 'Country',
            id: 'country',
            accessorKey: 'country',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.country || '-',
        },
        {
            header: 'Status',
            id: 'status',
            accessorKey: 'status',
            size: 100,
            enableSorting: false,
            cell: ({ row }) => row.original.status || '-',
        },
        {
            header: 'Remark',
            id: 'remark',
            accessorKey: 'remark',
            size: 200,
            enableSorting: false,
            cell: ({ row }) => row.original.remark || '-',
        },
    ]
}
