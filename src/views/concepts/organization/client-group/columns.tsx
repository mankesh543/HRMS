import PermissionCheck from '@/components/shared/PermissionCheck'
import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye, TbCopy } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type ClientGroupRow = {
    id: string
    groupNo?: string
    groupName?: string
    groupCode?: string
    country?: string
    status?: string
    remark?: string
    createdAt?: string
    updatedAt?: string
    teams?: { email: string }[]
}

/* ================= ACTIONS ================= */

type ClientGroupTableActions = {
    onEdit?: (row: ClientGroupRow) => void
    onView?: (row: ClientGroupRow) => void
    onCopy?: (row: ClientGroupRow) => void
}

/* ================= COLUMNS ================= */
/* 🔒 NAME SAME */

export const clientGroupColumns = (
    actions: ClientGroupTableActions
): ColumnDef<ClientGroupRow>[] => {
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
            size: 130,
            minSize: 130,
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <PermissionCheck module="organization" action="edit">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer"
                                    onClick={() => onEdit(data)}
                                >
                                    <TbPencil />
                                </button>
                            </PermissionCheck>
                        )}

                        {onView && (
                            <PermissionCheck module="organization" action="view">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
                                </button>
                            </PermissionCheck>
                        )}

                        {onCopy && (
                            <PermissionCheck module="organization" action="add">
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
            header: 'Group No.',
            id: 'groupNo',
            accessorKey: 'groupNo',
            size: 120,
        },
        {
            header: 'Client Group',
            id: 'groupName',
            accessorKey: 'groupName',
            size: 180,
        },
        {
            header: 'Team',
            id: 'teamMembers',
            accessorKey: 'teams',
            size: 200,
            cell: ({ row }) => {
                const teams = row.original.teams
                if (!teams || teams.length === 0) return '-'
                return (
                    <div className="flex flex-col gap-1">
                        {teams.map((team, index) => (
                            <span key={index} className="truncate">{team.email}</span>
                        ))}
                    </div>
                )
            },
        },
        {
            header: 'Group Code',
            id: 'groupCode',
            accessorKey: 'groupCode',
            size: 120,
        },

        {
            header: 'Country',
            id: 'country',
            accessorKey: 'country',
            size: 150,
        },
        {
            header: 'Status',
            id: 'status',
            accessorKey: 'status',
            size: 100,
        },
        {
            header: 'Remark',
            id: 'remark',
            accessorKey: 'remark',
            size: 200,
        },
    ]
}
