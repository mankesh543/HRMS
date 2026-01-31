import PermissionCheck from '@/components/shared/PermissionCheck'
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
            header: 'Company No.',
            accessorKey: 'companyNo',
            size: 120,
        },
        {
            header: 'Company',
            accessorKey: 'companyName',
            size: 180,
        },
        {
            header: 'Company Code',
            accessorKey: 'companyCode',
            size: 120,
        },
        {
            header: 'Client Group',
            accessorKey: 'groupName',
            size: 150,
        },
        {
            header: 'Address',
            accessorKey: 'address',
            size: 200,
        },
        {
            header: 'Status',
            accessorKey: 'status',
            size: 100,
        },
        {
            header: 'Remark',
            accessorKey: 'remark',
            size: 200,
        },
    ]
}
