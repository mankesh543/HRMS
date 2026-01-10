import type { ColumnDef } from '@/components/shared/DataTable'

export const clientCompanyColumns: ColumnDef<Record<string, unknown>>[] = [
    {
        header: 'Company Name',
        accessorKey: 'name',
    },
    {
        header: 'Company Code',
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
