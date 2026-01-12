import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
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
}

/* ================= COLUMNS ================= */
/* 🔒 NAME SAME: clientLocationColumns */

export const clientLocationColumns = (
    actions: ClientLocationTableActions
): ColumnDef<ClientLocationRow>[] => {
    const { onEdit, onView } = actions

    return [
        {
            id: 'action',
            header: '',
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
            header: 'Client Location Name',
            accessorKey: 'name',
        },
        {
            header: 'Client Location Code',
            accessorKey: 'code',
        },
        {
            header: 'City',
            accessorKey: 'city',
        },
        {
            header: 'State',
            accessorKey: 'state',
        },
    ]
}
