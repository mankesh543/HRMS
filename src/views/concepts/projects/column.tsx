import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type ProjectRow = {
    id: string
    projectName: string
    projectNo: string
    subLocation?: {
        subLocationName: string
    }
    deadline?: string
    priority: string
    status: string
    remark?: string
}

/* ================= ACTION HANDLERS ================= */

type ProjectTableActions = {
    onEdit?: (row: ProjectRow) => void
    onView?: (row: ProjectRow) => void
    onCopy?: (row: ProjectRow) => void
}

/* ================= COLUMN FACTORY ================= */

export const projectColumns = (
    actions: ProjectTableActions
): ColumnDef<ProjectRow>[] => {
    const { onEdit, onView, onCopy } = actions

    return [
        {
            id: 'action',
            header: 'Action',
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <Tooltip title="Edit">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onEdit(data)}
                                >
                                    <TbPencil />
                                </button>
                            </Tooltip>
                        )}
                        {onView && (
                            <Tooltip title="View">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
                                </button>
                            </Tooltip>
                        )}
                        {onCopy && (
                            <Tooltip title="Copy">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onCopy(data)}
                                >
                                    <TbCopy />
                                </button>
                            </Tooltip>
                        )}
                    </div>
                )
            },
        },
        {
            header: '#',
            id: 'rowNumber',
            cell: ({ row }) => row.index + 1
        },
        {
            header: 'Project No.',
            accessorKey: 'projectNo',
        },
        {
            header: 'Project Name',
            accessorKey: 'projectName',
        },
        {
            header: 'SubLocation Name',
            accessorKey: 'subLocation.subLocationName',
        },
        {
            header: 'Location Name',
            accessorKey: 'subLocation.location.locationName',
        },
        {
            header: 'Company Name',
            accessorKey: 'subLocation.location.company.companyName',
        },
        {
            header: 'Deadline',
            accessorKey: 'deadline',
            cell: ({ row }) => row.original.deadline ? new Date(row.original.deadline).toLocaleDateString() : '-'
        },
        {
            header: 'Status',
            accessorKey: 'status',
        },
        {
            header: 'Priority',
            accessorKey: 'priority',
        },
        {
            header: 'Remark',
            accessorKey: 'remark',
        },
    ]
}
