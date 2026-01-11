import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type ClientCompanyRow = {
    'Company'?: string
    'Company No. (CC-11001)'?: string
    'Company Code'?: string
    'Company Name'?: string
    'Group Name'?: string
    'Address'?: string
    'Status (Active / Inactive)'?: string
    'Remark'?: string
}

export const clientCompanyColumns: ColumnDef<ClientCompanyRow>[] = [
    {
<<<<<<< HEAD
        header: 'Company',
        accessorKey: 'Company',
    },
    {
        header: 'Company No. (CC-11001)',
        accessorKey: 'Company No. (CC-11001)',
    },
    {
        header: 'Company Code',
        accessorKey: 'Company Code',
    },
    {
        header: 'Company Name',
        accessorKey: 'Company Name',
    },
    {
        header: 'Group Name',
        accessorKey: 'Group Name',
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
                                console.log('EDIT COMPANY', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none"
                            onClick={() => {
                                console.log('VIEW COMPANY', data)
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
        header: 'Company Name',
        accessorKey: 'name',
    },
    {
        header: 'Company Code',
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
