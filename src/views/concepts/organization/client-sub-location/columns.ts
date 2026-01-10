import type { ColumnDef } from '@/components/shared/DataTable'

export const clientSubLocationColumns: ColumnDef<Record<string, unknown>>[] = [
    {
        header: 'Client Sub Location Name',
        accessorKey: 'name',
    },
    {
        header: 'Client Sub Location Code',
        accessorKey: 'code',
    },
    {
        header: 'City',
        accessorKey: 'city',
    },
    {
        header: 'State',
        accessorKey: 'state',
    },
]
