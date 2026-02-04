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
    subLocationNo?: string
    subLocationName?: string
    subLocationCode?: string
    address?: string
    status?: string
    remark?: string
    note?: string
    location?: {
        locationName: string
        company?: {
            companyName: string
            group?: { groupName: string }
        }
    }
    clientGroup?: { groupName: string }
    group?: { groupName: string }
    company?: { companyName: string }
}

/* ================= ACTIONS ================= */

type ClientSubLocationTableActions = {
    onEdit?: (row: ClientSubLocationRow) => void
    onView?: (row: ClientSubLocationRow) => void
    onCopy?: (row: ClientSubLocationRow) => void
}

/* ================= COLUMNS ================= */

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
            header: 'SubLocation No.',
            accessorKey: 'subLocationNo',
            size: 120,
            cell: ({ row }) => row.original.subLocationNo || '-',
        },
        {
            header: 'Sublocation',
            accessorKey: 'subLocationName',
            size: 180,
            enableSorting: false,
            cell: ({ row }) => row.original.subLocationName || '-',
        },
        {
            header: 'Sublocation Code',
            accessorKey: 'subLocationCode',
            size: 120,
            cell: ({ row }) => row.original.subLocationCode || '-',
        },
        {
            header: 'Client Group',
            id: 'groupName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => (row.original.location?.company?.group?.groupName || row.original.clientGroup?.groupName || row.original.group?.groupName || '-'),
        },
        {
            header: 'Company',
            id: 'companyName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => (row.original.location?.company?.companyName || row.original.company?.companyName || '-'),
        },
        {
            header: 'Location',
            id: 'locationName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.location?.locationName || '-',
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
