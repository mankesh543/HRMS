import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type GroupRow = {
    id: string
    name?: string
    subLocation?: string
    project?: string
    note?: string
}

/* ================= ACTIONS ================= */

type GroupTableActions = {
    onEdit?: (row: GroupRow) => void
    onView?: (row: GroupRow) => void
}

/* ================= COLUMNS ================= */
/* 🔴 NAME SAME: groupColumns */

export const groupColumns = (
    actions: GroupTableActions
): ColumnDef<GroupRow>[] => {
    const { onEdit, onView } = actions

    return [
        {
            id: 'action',
            header: 'Action',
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
                    </div>
                )
            },
        },
        {
            header: '#',
            // accessorKey: '#',
        },
        {
            header: 'Group No.',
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
            header: 'Client Group',
            accessorKey: 'clientGroup',
        },
        {
            header: 'Company',
            accessorKey: 'company',
        },
        {
            header: 'Location',
            accessorKey: 'location',
        },
        {
            header: 'SubLocation',
            accessorKey: 'subLocation',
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
