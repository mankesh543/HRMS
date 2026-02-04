import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type IpAddressRow = {
    id: string
    ipAddress: string
    ipAddressName: string
    ipNo: string
    status: string
    remark?: string
    groupName?: string
    companyName?: string
    locationName?: string
    subLocationName?: string
}

/* ================= ACTION HANDLERS ================= */

type IpAddressTableActions = {
    onEdit?: (row: IpAddressRow) => void
    onView?: (row: IpAddressRow) => void
    onCopy?: (row: IpAddressRow) => void
}

/* ================= COLUMN FACTORY ================= */

export const ipAddressesColumns = (
    actions: IpAddressTableActions
): ColumnDef<IpAddressRow>[] => {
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
                            <PermissionCheck module="ip_address" action="edit">
                                <Tooltip title="Edit">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary"
                                        onClick={() => onEdit(data)}
                                    >
                                        <TbPencil />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}
                        {onView && (
                            <PermissionCheck module="ip_address" action="view">
                                <Tooltip title="View">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary"
                                        onClick={() => onView(data)}
                                    >
                                        <TbEye />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}
                        {onCopy && (
                            <PermissionCheck module="ip_address" action="copy">
                                <Tooltip title="Copy">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary"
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
            header: 'IP No.',
            accessorKey: 'ipNo',
            size: 120,
            cell: ({ row }) => row.original.ipNo || '-',
        },
        {
            header: 'IP Address',
            accessorKey: 'ipAddress',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.ipAddress || '-',
        },
        {
            header: 'IP Address Name',
            accessorKey: 'ipAddressName',
            size: 180,
            enableSorting: false,
            cell: ({ row }) => row.original.ipAddressName || '-',
        },
        {
            header: 'Client Group',
            accessorKey: 'groupName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.groupName || '-',
        },
        {
            header: 'Company',
            accessorKey: 'companyName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.companyName || '-',
        },
        {
            header: 'Location',
            accessorKey: 'locationName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.locationName || '-',
        },
        {
            header: 'Sublocation',
            accessorKey: 'subLocationName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.subLocationName || '-',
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
            accessorKey: 'remark',
            size: 200,
            enableSorting: false,
            cell: ({ row }) => row.original.remark || '-',
        },
    ]
}
