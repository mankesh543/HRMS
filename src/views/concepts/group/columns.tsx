import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type GroupRow = {
    id?: string
    name?: string
    subLocation?: string
    project?: string
    note?: string
}

export const groupColumns: ColumnDef<GroupRow>[] = [
    {
        header: 'NAME',
        accessorKey: 'name',
    },
    {
        header: 'EMAIL',
        accessorKey: 'subLocation',
    },
    {
        header: 'LOCATION',
        accessorKey: 'location',
    },
    {
        header: 'STATUS',
        accessorKey: 'status',
    },
    {
        header: 'SPENT',
        accessorKey: 'spent',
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
                                console.log('EDIT GROUP', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none font-semibold"
                            onClick={() => {
                                console.log('VIEW GROUP', data)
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
