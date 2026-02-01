import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type IpAddressRow = {
    id: string
    ipAddress: string
    ipAddressName: string
    ipAddressNo: string
    status: string
    remark?: string
    clientGroup?: { groupName: string }
    company?: { companyName: string }
    location?: { locationName: string }
    subLocation?: { subLocationName: string }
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
        },
        {
            header: 'IP Address',
            accessorKey: 'ipAddress',
            size: 150,
        },
        {
            header: 'IP Address Name',
            accessorKey: 'ipAddressName',
            size: 180,
        },
        {
            header: 'Client Group',
            accessorKey: 'groupName',
            size: 150,
        },
        {
            header: 'Company',
            accessorKey: 'companyName',
            size: 150,
        },
        {
            header: 'Location',
            accessorKey: 'locationName',
            size: 150,
        },
        {
            header: 'Sublocation',
            accessorKey: 'subLocationName',
            size: 150,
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
