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
            header: 'Location No.',
            accessorKey: 'locationNo',
            size: 120,
        },
        {
            header: 'Location',
            accessorKey: 'locationName',
            size: 180,
        },
        {
            header: 'Location Code',
            accessorKey: 'locationCode',
            size: 120,
        },
        {
            header: 'Client Group',
            id: 'groupName',
            size: 150,
            accessorFn: (row: any) => row.company?.group?.groupName || row.clientGroup?.groupName || row.group?.groupName || 'No Group',
        },
        {
            header: 'Company',
            id: 'companyName',
            size: 150,
            accessorFn: (row: any) => row.company?.companyName || 'No Company',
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
            id: 'remark',
            size: 200,
            accessorFn: (row: any) => row.remark || row.note || '-',
        },
    ]
}
