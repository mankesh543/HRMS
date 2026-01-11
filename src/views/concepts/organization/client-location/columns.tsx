import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type ClientLocationRow = {
    'Location'?: string
    'Location No. (CL-11001)'?: string
    'Location Code'?: string
    'Location Name'?: string
    'Company Name'?: string
    'Address'?: string
    'Status (Active / Inactive)'?: string
    'Remark'?: string
}

export const clientLocationColumns: ColumnDef<ClientLocationRow>[] = [
    {
<<<<<<< HEAD
        header: 'Location',
        accessorKey: 'Location',
    },
    {
        header: 'Location No. (CL-11001)',
        accessorKey: 'Location No. (CL-11001)',
    },
    {
        header: 'Location Code',
        accessorKey: 'Location Code',
    },
    {
        header: 'Location Name',
        accessorKey: 'Location Name',
    },
    {
        header: 'Company Name',
        accessorKey: 'Company Name',
    },
    {
        header: 'Address',
        accessorKey: 'Address',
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
                                console.log('EDIT CLIENT LOCATION', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none"
                            onClick={() => {
                                console.log('VIEW CLIENT LOCATION', data)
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
        header: 'Client Location Name',
        accessorKey: 'name',
    },
    {
        header: 'Client Location Code',
        accessorKey: 'code',
    },
    {
        header: 'City',
        accessorKey: 'city',
    },
    {
        header: 'State',
        accessorKey: 'state',
    },
]
