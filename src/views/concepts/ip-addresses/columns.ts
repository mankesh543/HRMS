import type { ColumnDef } from '@/components/shared/DataTable'

export const ipAddressesColumns: ColumnDef<Record<string, unknown>>[] = [
    {
        header: 'IP Address',
        accessorKey: 'ip',
    },
    {
        header: 'IP Name',
        accessorKey: 'name',
    },
    {
        header: 'Client Sub Location',
        accessorKey: 'subLocation',
    },
    {
        header: 'Additional Note',
        accessorKey: 'note',
    },
    {
        header: 'Status',
        accessorKey: 'status',
    },
]
