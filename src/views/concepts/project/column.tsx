import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type ProjectRow = {
    id?: string
    name?: string
    subLocation?: string
    timeline?: string
    note?: string
}

export const projectColumns: ColumnDef<ProjectRow>[] = [
    {
        header: 'Project Name',
        accessorKey: 'name',
    },
    {
        header: 'Sub Location',
        accessorKey: 'subLocation',
    },
    {
        header: 'Timeline',
        accessorKey: 'timeline',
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
                                console.log('EDIT PROJECT', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none font-semibold"
                            onClick={() => {
                                console.log('VIEW PROJECT', data)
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
