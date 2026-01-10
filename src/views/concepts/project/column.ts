import type { ColumnDef } from '@/components/shared/DataTable'

export const projectColumns: ColumnDef<Record<string, unknown>>[] = [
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
