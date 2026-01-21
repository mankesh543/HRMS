import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type GroupRow = {
    id: string
    groupName: string
    groupCode: string
    groupNo: string
    status: string
    remark?: string
    clientGroup?: { groupName: string }
    company?: { companyName: string }
    location?: { locationName: string }
    subLocation?: { subLocationName: string }
}

/* ================= ACTIONS ================= */

type GroupTableActions = {
    onEdit?: (row: GroupRow) => void
    onView?: (row: GroupRow) => void
    onCopy?: (row: GroupRow) => void
}

/* ================= COLUMNS ================= */

export const groupColumns = (
    actions: GroupTableActions
): ColumnDef<GroupRow>[] => {
    const { onEdit, onView, onCopy } = actions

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
                                    className="text-xl cursor-pointer hover:text-primary"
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
                                    className="text-xl cursor-pointer hover:text-primary"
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
            id: 'rowNumber',
            cell: ({ row }) => row.index + 1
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
            accessorKey: 'clientGroupName',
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
            header: 'Remark',
            accessorKey: 'remark',
        },
    ]
}
