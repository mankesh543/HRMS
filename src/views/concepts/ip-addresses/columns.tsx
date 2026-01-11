import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type IpAddressRow = {
    id?: string
    ip?: string
    name?: string
    subLocation?: string
    note?: string
    status?: string
}

export const ipAddressesColumns: ColumnDef<IpAddressRow>[] = [
    {
        header: '',
        id: 'action',
        cell: ({ row }) => {
            const data = row.original

            return (
                <div className="flex items-center gap-3">
                    <Tooltip title="Edit">
                        <div
                            className="text-xl cursor-pointer select-none font-semibold"
                            onClick={() => {
                                console.log('EDIT IP ADDRESS', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none font-semibold"
                            onClick={() => {
                                console.log('VIEW IP ADDRESS', data)
                            }}
                        >
                            <TbEye />
                        </div>
                    </Tooltip>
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
