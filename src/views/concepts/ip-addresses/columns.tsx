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
                            <PermissionCheck module="ip_address" action="view">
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
                            <PermissionCheck module="ip_address" action="add">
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
            header: 'IP Address No.',
            accessorKey: 'ipNo',
        },
        {
            header: 'IP Address',
            accessorKey: 'ipAddress',
        },
        {
            header: 'IP Address Name',
            accessorKey: 'ipAddressName',
        },
        {
            header: 'Client Group',
            accessorKey: 'groupName',
        },
        {
            header: 'Company',
            accessorKey: 'companyName',
        },
        {
            header: 'Location',
            accessorKey: 'locationName',
        },
        {
            header: 'SubLocation',
            accessorKey: 'subLocationName',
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
