import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type ClientGroupRow = {
    id?: string
    name?: string
    code?: string
    country?: string
    status?: string
    note?: string
}

export const clientGroupColumns: ColumnDef<ClientGroupRow>[] = [
    {
        header: 'Client Group Name',
        accessorKey: 'name',
    },
    {
        header: 'Client Group Code',
        accessorKey: 'code',
    },
    {
        header: 'Country',
        accessorKey: 'country',
    },
    {
        header: 'Status',
        accessorKey: 'status',
    },
    {
        header: 'Additional Note',
        accessorKey: 'note',
    },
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
                                console.log('EDIT CLIENT GROUP', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none font-semibold"
                            onClick={() => {
                                console.log('VIEW CLIENT GROUP', data)
                            }}
                        >
                            <TbEye />
                        </div>
                    </Tooltip>
                </div>
            )
        },
    },
]
