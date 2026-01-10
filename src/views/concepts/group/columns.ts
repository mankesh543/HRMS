import type { ColumnDef } from '@/components/shared/DataTable'

export const groupColumns: ColumnDef<Record<string, unknown>>[] = [
    {
        header: 'Group Name',
        accessorKey: 'name',
    },
    {
        header: 'Client Sub Location',
        accessorKey: 'subLocation',
    },
    {
        header: 'Project',
        accessorKey: 'project',
    },
    {
        header: 'Additional Note',
        accessorKey: 'note',
    },
]
