import type { ColumnDef } from '@/components/shared/DataTable'

export const clientLocationColumns: ColumnDef<Record<string, unknown>>[] = [
    {
        header: 'Client Location Name',
        accessorKey: 'name',
    },
    {
        header: 'Client Location Code',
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
