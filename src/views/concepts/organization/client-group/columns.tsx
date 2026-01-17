import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type ClientGroupRow = {
    id: string
    name?: string
    code?: string
    country?: string
    status?: string
    note?: string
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
            id: 'action',
            header: 'Action',
            size: 130,
            minSize: 130,
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <Tooltip title="Edit">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer"
                                    onClick={() => onEdit(data)}
                                >
                                    <TbPencil />
                                </button>
                            </Tooltip>
                        )}

                        {onView && (
                            <Tooltip title="View">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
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
                    </div>
                )
            },
        },
        {
            header: '#',
            // accessorKey: '#',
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
        },
        {
            header: 'Remark',
            accessorKey: 'remark',
        },
    ]
}
