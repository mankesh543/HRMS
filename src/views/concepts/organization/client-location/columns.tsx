import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type ClientLocationRow = {
    id: string
    name?: string
    code?: string
    city?: string
    state?: string
}

/* ================= ACTIONS ================= */

type ClientLocationTableActions = {
    onEdit?: (row: ClientLocationRow) => void
    onView?: (row: ClientLocationRow) => void
    onCopy?: (row: ClientLocationRow) => void
}

/* ================= COLUMNS ================= */
/* 🔒 NAME SAME: clientLocationColumns */

export const clientLocationColumns = (
    actions: ClientLocationTableActions
): ColumnDef<ClientLocationRow>[] => {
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
            header: 'Location No.',
            accessorKey: 'locationNo',
        },
        {
            header: 'Location Name',
            accessorKey: 'locationName',
        },
        {
            header: 'Location Code',
            accessorKey: 'locationCode',
        },

        {
            header: 'Company Name',
            accessorKey: 'companyName',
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
