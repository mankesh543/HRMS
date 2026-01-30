import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type ProjectRow = {
    id: string
    projectNo: string
    name: string
    clientGroupId?: string
    companyId?: string
    locationId?: string
    sublocationId?: string
    deadline?: string
    status: string
    priority: string
    note?: string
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
            header: '#',
            id: 'row_index',
            cell: ({ row }) => row.index + 1,
        },
        {
            id: 'action',
            header: 'Action',
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <PermissionCheck module="project" action="edit">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onEdit(data)}
                                >
                                    <TbPencil />
                                </button>
                            </PermissionCheck>
                        )}
                        {onView && (
                            <PermissionCheck module="project" action="view">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
                                </button>
                            </PermissionCheck>
                        )}
                        {onCopy && (
                            <PermissionCheck module="project" action="add">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer hover:text-primary"
                                    onClick={() => onCopy(data)}
                                >
                                    <TbCopy />
                                </button>
                            </PermissionCheck>
                        )}
                    </div>
                )
            },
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
