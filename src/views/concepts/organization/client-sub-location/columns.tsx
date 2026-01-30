import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type ClientSubLocationRow = {
    id: string
    name?: string
    code?: string
    city?: string
    state?: string
}

/* ================= ACTIONS ================= */

type ClientSubLocationTableActions = {
    onEdit?: (row: ClientSubLocationRow) => void
    onView?: (row: ClientSubLocationRow) => void
    onCopy?: (row: ClientSubLocationRow) => void
}

/* ================= COLUMNS ================= */
/* 🔒 NAME SAME: clientSubLocationColumns */

export const clientSubLocationColumns = (
    actions: ClientSubLocationTableActions
): ColumnDef<ClientSubLocationRow>[] => {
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
                            <PermissionCheck module="organization" action="edit">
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
                            <PermissionCheck module="organization" action="view">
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
            header: 'SubLocation No.',
            accessorKey: 'subLocationNo',
        },
        {
            header: 'SubLocation Name',
            accessorKey: 'subLocationName',
        },
        {
            header: 'SubLocation Code',
            accessorKey: 'subLocationCode',
        },

        {
            header: 'Location Name',
            accessorKey: 'locationName',
        },
        {
            header: 'Address',
            accessorKey: 'address',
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
