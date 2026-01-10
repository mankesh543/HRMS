import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

type ProjectRow = {
    'Project'?: string
    'Project No. (P-11001)'?: string
    'Project Name'?: string
    'SubLocation Name'?: string
    'Deadline'?: string
    'Status (Active / Inactive)'?: string
    'Remark'?: string
}

export const projectColumns: ColumnDef<ProjectRow>[] = [
    {
        header: 'Project',
        accessorKey: 'Project',
    },
    {
        header: 'Project No. (P-11001)',
        accessorKey: 'Project No. (P-11001)',
    },
    {
        header: 'Project Name',
        accessorKey: 'Project Name',
    },
    {
        header: 'SubLocation Name',
        accessorKey: 'SubLocation Name',
    },
    {
        header: 'Deadline',
        accessorKey: 'Deadline',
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
        cell: ({ row }) => {
            const data = row.original

            return (
                <div className="flex items-center gap-3">
                    <Tooltip title="Edit">
                        <div
                            className="text-xl cursor-pointer select-none"
                            onClick={() => {
                                console.log('EDIT PROJECT', data)
                            }}
                        >
                            <TbPencil />
                        </div>
                    </Tooltip>

                    <Tooltip title="View">
                        <div
                            className="text-xl cursor-pointer select-none"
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
