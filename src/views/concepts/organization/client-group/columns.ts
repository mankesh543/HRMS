import type { ColumnDef } from '@/components/shared/DataTable'

export const clientGroupColumns: ColumnDef<Record<string, unknown>>[] = [
    {
        header: 'Client Group Name',
        accessorKey: 'name',
    },
    {
        header: 'Client Group Code',
        accessorKey: 'code',
    },
    {
        header: 'Country',
        accessorKey: 'country',
    },
    {
        header: 'Status',
        accessorKey: 'status',
    },
    {
        header: 'Additional Note',
        accessorKey: 'note',
    },
]
