import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type GroupRow = {
    id: string
    groupName: string
    groupNo: string
    status: string
    remark?: string
    clientGroupIds: string[]
    companyIds: string[]
    locationIds: string[]
    subLocationIds: string[]
    clientGroupName?: string
    companyName?: string
    locationName?: string
    subLocationName?: string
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
            header: '#',
            id: 'row_index',
        },
        {
            id: 'action',
            header: 'Action',
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <PermissionCheck module="group" action="edit">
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
                            <PermissionCheck module="group" action="view">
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
                            <PermissionCheck module="group" action="add">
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
            header: 'Group No.',
            accessorKey: 'groupNo',
        },
        {
            header: 'Group Name',
            accessorKey: 'groupName',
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
