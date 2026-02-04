import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type GroupRow = {
    id: string
    groupName: string
    groupNo: string
    status: string
    remark?: string
    clientGroupIds: string[]
    companyIds: string[]
    locationIds: string[]
    subLocationIds: string[]
    clientGroupName?: string
    companyName?: string
    locationName?: string
    subLocationName?: string
    teamMemberEmails?: string
    members?: Array<{
        team?: {
            id: string
            teamName?: string
            email?: string
        }
    }>
}

/* ================= ACTIONS ================= */

type GroupTableActions = {
    onEdit?: (row: GroupRow) => void
    onView?: (row: GroupRow) => void
    onCopy?: (row: GroupRow) => void
}

/* ================= COLUMNS ================= */

export const groupColumns = (
    actions: GroupTableActions
): ColumnDef<GroupRow>[] => {
    const { onEdit, onView, onCopy } = actions

    return [
        {
            header: '#',
            id: 'row_index',
        },
        {
            id: 'action',
            header: 'Action',
            enableSorting: false,
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <PermissionCheck module="group" action="edit">
                                <Tooltip title="Edit">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary"
                                        onClick={() => onEdit(data)}
                                    >
                                        <TbPencil />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}
                        {onView && (
                            <PermissionCheck module="group" action="view">
                                <Tooltip title="View">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary"
                                        onClick={() => onView(data)}
                                    >
                                        <TbEye />
                                    </button>
                                </Tooltip>
                            </PermissionCheck>
                        )}
                        {onCopy && (
                            <PermissionCheck module="group" action="copy">
                                <Tooltip title="Copy">
                                    <button
                                        type="button"
                                        className="text-xl cursor-pointer hover:text-primary"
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
            header: 'Group No.',
            accessorKey: 'groupNo',
            size: 120,
            cell: ({ row }) => row.original.groupNo || '-',
        },
        {
            header: 'Group',
            accessorKey: 'groupName',
            size: 180,
            enableSorting: false,
            cell: ({ row }) => row.original.groupName || '-',
        },
        {
            header: 'Client Group',
            accessorKey: 'clientGroupName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.clientGroupName || '-',
        },
        {
            header: 'Company',
            accessorKey: 'companyName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.companyName || '-',
        },
        {
            header: 'Location',
            accessorKey: 'locationName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.locationName || '-',
        },
        {
            header: 'Sublocation',
            accessorKey: 'subLocationName',
            size: 150,
            enableSorting: false,
            cell: ({ row }) => row.original.subLocationName || '-',
        },
        {
            header: 'Team Members',
            accessorKey: 'teamMemberEmails',
            size: 250,
            enableSorting: false,
            cell: ({ row }) => {
                const emails = row.original.teamMemberEmails || ''
                if (!emails) return <span>-</span>

                // Show first 2 emails, truncate rest
                const emailList = emails.split(', ')
                const displayEmails = emailList.slice(0, 2).join(', ')
                const remaining = emailList.length - 2

                return (
                    <Tooltip title={emails}>
                        <span className="cursor-help">
                            {displayEmails}
                            {remaining > 0 && <span className="text-gray-500"> +{remaining} more</span>}
                        </span>
                    </Tooltip>
                )
            },
        },
        {
            header: 'Status',
            accessorKey: 'status',
            size: 100,
            enableSorting: false,
            cell: ({ row }) => row.original.status || '-',
        },
        {
            header: 'Remark',
            accessorKey: 'remark',
            size: 200,
            enableSorting: false,
            cell: ({ row }) => row.original.remark || '-',
        },
    ]
}
