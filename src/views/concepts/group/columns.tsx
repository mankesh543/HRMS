import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type GroupRow = {
    'Group'?: string
    'Group No. (G-11001)'?: string
    'Group Code'?: string
    'Group Name'?: string
    'Client Group'?: string
    'Company'?: string
    'Location'?: string
    'SubLocation'?: string
    'Status (Active / Inactive)'?: string
    'Remark'?: string
}

export const groupColumns: ColumnDef<GroupRow>[] = [
    {
<<<<<<< HEAD
        header: 'Group',
        accessorKey: 'Group',
    },
    {
        header: 'Group No. (G-11001)',
        accessorKey: 'Group No. (G-11001)',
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
        header: 'Client Group',
        accessorKey: 'Client Group',
    },
    {
        header: 'Company',
        accessorKey: 'Company',
    },
    {
        header: 'Location',
        accessorKey: 'Location',
    },
    {
        header: 'SubLocation',
        accessorKey: 'SubLocation',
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
=======
>>>>>>> gaurav-current
        header: '',
        id: 'action',
        cell: ({ row }) => {
            const data = row.original

            return (
                <div className="flex items-center gap-3">
                    <Tooltip title="Edit">
                        <div
                            className="text-xl cursor-pointer select-none"
                            onClick={() => {
                                console.log('EDIT GROUP', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none"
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
]
