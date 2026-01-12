import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type IpAddressRow = {
    id: string
    ip: string
    name: string
    subLocation: string
    status: string
    note?: string
}

/* ================= ACTION HANDLERS ================= */

type IpAddressTableActions = {
    onEdit?: (row: IpAddressRow) => void
    onView?: (row: IpAddressRow) => void
}

/* ================= COLUMN FACTORY ================= */

export const ipAddressesColumns = (
    actions: IpAddressTableActions
): ColumnDef<IpAddressRow>[] => {
    const { onEdit, onView } = actions

    return [
        {
            id: 'actions',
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
            header: 'IP Address',
            accessorKey: 'ip',
        },
        {
            header: 'IP Name',
            accessorKey: 'name',
        },
        {
            header: 'Client Sub Location',
            accessorKey: 'subLocation',
        },
        {
            header: 'Additional Note',
            accessorKey: 'note',
        },
        {
            header: 'Status',
            accessorKey: 'status',
        },
    ]
}
