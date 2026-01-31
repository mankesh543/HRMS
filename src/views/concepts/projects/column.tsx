import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'
import { formatDate } from '@/utils/dateHelper'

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
            size: 120,
        },
        {
            header: 'Project',
            accessorKey: 'projectName',
            size: 180,
        },
        {
            header: 'Client Group',
            accessorKey: 'subLocation.location.company.group.groupName',
            size: 150,
        },
        {
            header: 'Company',
            accessorKey: 'subLocation.location.company.companyName',
            size: 150,
        },
        {
            header: 'Location',
            accessorKey: 'subLocation.location.locationName',
            size: 150,
        },
        {
            header: 'Sublocation',
            accessorKey: 'subLocation.subLocationName',
            size: 150,
        },
        {
            header: 'Deadline',
            accessorKey: 'deadline',
            size: 150,
            cell: ({ row }) => formatDate(row.original.deadline)
        },
        {
            header: 'Status',
            accessorKey: 'status',
            size: 100,
        },
        {
            header: 'Priority',
            accessorKey: 'priority',
            size: 100,
        },
        {
            header: 'Remark',
            accessorKey: 'remark',
            size: 200,
        },
    ]
}
