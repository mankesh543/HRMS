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
    companyNo?: string
    companyName?: string
    companyCode?: string
    address?: string
    status?: string
    remark?: string
    note?: string
    group?: { groupName: string }
    clientGroup?: { groupName: string }
}

/* ================= ACTIONS ================= */

type ClientCompanyTableActions = {
    onEdit?: (row: ClientCompanyRow) => void
    onView?: (row: ClientCompanyRow) => void
    onCopy?: (row: ClientCompanyRow) => void
}

/* ================= COLUMNS ================= */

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
            enableSorting: false,
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <PermissionCheck module="organization" action="edit">
                                <Tooltip title="Edit">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors"
                                        onClick={() => onEdit(data)}
                                    >
                                        <TbPencil />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {onView && (
                            <PermissionCheck module="organization" action="view">
                                <Tooltip title="View">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors"
                                        onClick={() => onView(data)}
                                    >
                                        <TbEye />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}

                        {onCopy && (
                            <PermissionCheck module="organization" action="copy">
                                <Tooltip title="Copy">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors"
                                        onClick={() => onCopy(data)}
                                    >
                                        <TbCopy />
                                    </button>
                                </Tooltip>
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
            cell: ({ row }) => row.original.companyNo || '-',
        },
        {
            header: 'Company',
            accessorKey: 'companyName',
            size: 180,
            enableSorting: false,
            cell: ({ row }) => row.original.companyName || '-',
        },
        {
            header: 'Company Code',
            accessorKey: 'companyCode',
            size: 120,
            cell: ({ row }) => row.original.companyCode || '-',
        },
        {
            header: 'Client Group',
            id: 'groupName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => (row.original.group?.groupName || row.original.clientGroup?.groupName || '-'),
        },
        {
            header: 'Address',
            accessorKey: 'address',
            size: 200,
            enableSorting: false,
            cell: ({ row }) => row.original.address || '-',
        },
        {
            header: 'Status',
            accessorKey: 'status',
            size: 100,
            enableSorting: false,
            cell: ({ row }) => row.original.status || '-',
        },
        {
            header: 'Remark',
            id: 'remark',
            size: 200,
            enableSorting: false,
            cell: ({ row }) => row.original.remark || row.original.note || '-',
        },
    ]
}
