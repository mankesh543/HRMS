import type { ColumnDef } from '@/components/shared/DataTable'

export const userColumns: ColumnDef<any>[] = [
  {
    header: 'User Name',
    accessorKey: 'name',
  },
  {
    header: 'Email',
    accessorKey: 'email',
  },
  {
    header: 'Phone',
    accessorKey: 'phone',
  },
  {
    header: 'Sub Location',
    accessorKey: 'subLocation',
  },
  {
    header: 'Status',
    accessorKey: 'status',
  },
  {
    header: 'Login Method',
    accessorKey: 'loginMethod',
  },
  {
    header: 'Address',
    accessorKey: 'address',
  },
]
