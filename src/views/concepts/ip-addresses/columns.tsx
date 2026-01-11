import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type IpAddressRow = {
    'IP Address'?: string
    'IP Adress Name'?: string
    'Client Group'?: string
    'Company'?: string
    'Location'?: string
    'SubLocation'?: string
    'Status (Active / Inactive)'?: string
    'Remark'?: string
}

export const ipAddressesColumns: ColumnDef<IpAddressRow>[] = [
    {
<<<<<<< HEAD
        header: 'IP Address',
        accessorKey: 'IP Address',
    },
    {
        header: 'IP Adress Name',
        accessorKey: 'IP Adress Name',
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
                                console.log('EDIT IP ADDRESS', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none"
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
