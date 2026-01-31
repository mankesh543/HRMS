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
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <PermissionCheck module="organization" action="edit">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer"
                                    onClick={() => onEdit(data)}
                                >
                                    <TbPencil />
                                </button>
                            </PermissionCheck>
                        )}

                        {onView && (
                            <PermissionCheck module="organization" action="view">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
                                </button>
                            </PermissionCheck>
                        )}

                        {onCopy && (
                            <PermissionCheck module="organization" action="add">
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
            header: 'Group No',
            id: 'groupNo',
            accessorKey: 'groupNo',
        },
        {
            header: 'Group Name',
            id: 'groupName',
            accessorKey: 'groupName',
        },
        {
            header: 'Group Code',
            id: 'groupCode',
            accessorKey: 'groupCode',
        },

        {
            header: 'Country',
            id: 'country',
            accessorKey: 'country',
        },
        {
            header: 'Status',
            id: 'status',
            accessorKey: 'status',
        },
        {
            header: 'Remark',
            id: 'remark',
            accessorKey: 'remark',
        },
    ]
}
