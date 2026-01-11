import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type ClientGroupRow = {
    'Client Group'?: string
    'Group No. (CB-11001)'?: string
    'Group Code'?: string
    'Group Name'?: string
    'Country'?: string
    'Status (Active / Inactive)'?: string
    'Remark'?: string
}

export const clientGroupColumns: ColumnDef<ClientGroupRow>[] = [
    {
<<<<<<< HEAD
        header: 'Client Group',
        accessorKey: 'Client Group',
    },
    {
        header: 'Group No. (CB-11001)',
        accessorKey: 'Group No. (CB-11001)',
    },
    {
        header: 'Group Code',
        accessorKey: 'Group Code',
    },
    {
        header: 'Group Name',
        accessorKey: 'Group Name',
    },
    {
        header: 'Country',
        accessorKey: 'Country',
    },
    {
        header: 'Status (Active / Inactive)',
        accessorKey: 'Status (Active / Inactive)',
    },
    {
        header: 'Remark',
        accessorKey: 'Remark',
    },
    {
        header: '',
        id: 'action',
=======
        header: 'Action',
        id: 'Action',
>>>>>>> gaurav-current
        cell: ({ row }) => {
            const data = row.original

            return (
                <div className="flex items-center gap-3">
                    <Tooltip title="Edit">
                        <div
                            className="text-xl cursor-pointer select-none"
                            onClick={() => {
                                console.log('EDIT CLIENT GROUP', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none"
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
    {
        header: 'Group Name',
        accessorKey: 'name',
    },
    {
        header: 'Group Code',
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
        header: 'Remark',
        accessorKey: 'remark',
    },
    
]
