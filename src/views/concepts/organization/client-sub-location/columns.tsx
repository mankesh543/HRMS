import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type ClientSubLocationRow = {
    'SubLocation'?: string
    'SubLocation No. (CS-11001)'?: string
    'SubLocation Code'?: string
    'SubLocation Name'?: string
    'Location Name'?: string
    'Address'?: string
    'Status (Active / Inactive)'?: string
    'Remark'?: string
}

export const clientSubLocationColumns: ColumnDef<ClientSubLocationRow>[] = [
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
                                console.log('EDIT CLIENT SUB LOCATION', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none"
                            onClick={() => {
                                console.log('VIEW CLIENT SUB LOCATION', data)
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
        header: 'Client Sub Location Name',
        accessorKey: 'name',
    },
    {
        header: 'Client Sub Location Code',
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
