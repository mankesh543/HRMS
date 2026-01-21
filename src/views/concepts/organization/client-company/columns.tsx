import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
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
    onCopy?: (row: ClientCompanyRow) => void
}

/* ================= COLUMNS ================= */
/* 🔒 NAME SAME: clientCompanyColumns */

export const clientCompanyColumns = (
    actions: ClientCompanyTableActions
): ColumnDef<ClientCompanyRow>[] => {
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
            // accessorKey: '#',
        },
        {
            header: 'Company No.',
            accessorKey: 'companyNo',
        },
        {
            header: 'Company Name',
            accessorKey: 'companyName',
        },
        {
            header: 'Company Code',
            accessorKey: 'companyCode',
        },

        {
            header: 'Group Name',
            accessorKey: 'groupName',
        },
        {
            header: 'Address',
            accessorKey: 'address',
        },
        {
            header: 'Status ',
            accessorKey: 'status',
        },
        {
            header: 'Remark ',
            accessorKey: 'remark',
        },
    ]
}
