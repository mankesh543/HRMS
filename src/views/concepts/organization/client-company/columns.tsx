import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type ClientCompanyRow = {
    id: string
    name?: string
    code?: string
    city?: string
    state?: string
}

/* ================= ACTIONS ================= */

type ClientCompanyTableActions = {
    onEdit?: (row: ClientCompanyRow) => void
    onView?: (row: ClientCompanyRow) => void
}

/* ================= COLUMNS ================= */
/* 🔒 NAME SAME: clientCompanyColumns */

export const clientCompanyColumns = (
    actions: ClientCompanyTableActions
): ColumnDef<ClientCompanyRow>[] => {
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
            header: 'Company Name',
            accessorKey: 'name',
        },
        {
            header: 'Company Code',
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
