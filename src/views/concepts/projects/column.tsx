import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'
import { formatDate } from '@/utils/dateHelper'

/* ================= ROW TYPE ================= */

export type ProjectRow = {
    id: string
    projectNo: string
    projectName?: string
    name?: string
    clientGroupId?: string
    companyId?: string
    locationId?: string
    sublocationId?: string
    deadline?: string
    status: string
    priority: string
    note?: string
    remark?: string
    subLocation?: {
        subLocationName: string
        location?: {
            locationName: string
            company?: {
                companyName: string
                group?: {
                    groupName: string
                }
            }
        }
    }
}

/* ================= ACTIONS ================= */

type ProjectTableActions = {
    onEdit?: (row: ProjectRow) => void
    onView?: (row: ProjectRow) => void
    onCopy?: (row: ProjectRow) => void
}

/* ================= COLUMNS ================= */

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
                                <Tooltip title="Edit">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors"
                                        onClick={() => onEdit(data)}
                                    >
                                        <TbPencil />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}
                        {onView && (
                            <PermissionCheck module="project" action="view">
                                <Tooltip title="View">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors"
                                        onClick={() => onView(data)}
                                    >
                                        <TbEye />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}
                        {onCopy && (
                            <PermissionCheck module="project" action="copy">
                                <Tooltip title="Copy">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary transition-colors"
                                        onClick={() => onCopy(data)}
                                    >
                                        <TbCopy />
                                    </button>
                                </Tooltip>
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
            header: 'Project Name',
            id: 'projectName',
            size: 180,
            accessorFn: (row: any) => row.projectName || row.name || '-',
        },
        {
            header: 'Client Group',
            id: 'groupName',
            size: 150,
            accessorFn: (row: any) => row.subLocation?.location?.company?.group?.groupName || row.clientGroup?.groupName || row.groupName || 'No Group',
        },
        {
            header: 'Company',
            id: 'companyName',
            size: 150,
            accessorFn: (row: any) => row.subLocation?.location?.company?.companyName || row.company?.companyName || 'No Company',
        },
        {
            header: 'Location',
            id: 'locationName',
            size: 150,
            accessorFn: (row: any) => row.subLocation?.location?.locationName || row.location?.locationName || 'No Location',
        },
        {
            header: 'Sublocation',
            id: 'subLocationName',
            size: 150,
            accessorFn: (row: any) => row.subLocation?.subLocationName || 'No Sublocation',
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
            id: 'remark',
            size: 200,
            accessorFn: (row: any) => row.remark || row.note || '-',
        },
    ]
}
