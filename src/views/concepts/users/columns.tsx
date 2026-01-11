import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type UserRow = {
    'User No.'?: string
    'User Name'?: string
    'Email'?: string
    'Phone'?: string
    'Sub Location'?: string
    'Status'?: string
    'Login Method'?: string
    'Address'?: string
}

export const userColumns: ColumnDef<UserRow>[] = [
    {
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
                                console.log('EDIT USER', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none"
                            onClick={() => {
                                console.log('VIEW USER', data)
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
        header: 'User Name',
        accessorKey: 'name',
    },
    {
        header: 'Email',
        accessorKey: 'email',
    },
    {
        header: 'Phone',
        accessorKey: 'phone',
    },
    {
        header: 'Sub Location',
        accessorKey: 'subLocation',
    },
    {
        header: 'Status',
        accessorKey: 'status',
    },
    {
        header: 'Login Method',
        accessorKey: 'loginMethod',
    },
    {
        header: 'Address',
        accessorKey: 'address',
    },
]
