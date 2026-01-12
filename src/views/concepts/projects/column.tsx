import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type ProjectRow = {
    id: string
    name: string
    subLocation: string
    timeline: string
    note?: string
}

/* ================= ACTION HANDLERS ================= */

type ProjectTableActions = {
    onEdit?: (row: ProjectRow) => void
    onView?: (row: ProjectRow) => void
}

/* ================= COLUMN FACTORY ================= */

export const projectColumns = (
    actions: ProjectTableActions
): ColumnDef<ProjectRow>[] => {
    const { onEdit, onView } = actions

    return [
        {
            id: 'actions',
            header: '',
            cell: ({ row }) => {
                const data = row.original

                return (
                    <div className="flex items-center gap-3">
                        {onEdit && (
                            <Tooltip title="Edit">
                                <button
                                    type="button"
                                    className="text-xl cursor-pointer"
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
                                    className="text-xl cursor-pointer"
                                    onClick={() => onView(data)}
                                >
                                    <TbEye />
                                </button>
                            </Tooltip>
                        )}
                    </div>
                )
            },
        },
        {
            header: 'Project Name',
            accessorKey: 'name',
        },
        {
            header: 'Sub Location',
            accessorKey: 'subLocation',
        },
        {
            header: 'Timeline',
            accessorKey: 'timeline',
        },
        {
            header: 'Additional Note',
            accessorKey: 'note',
        },
    ]
}
