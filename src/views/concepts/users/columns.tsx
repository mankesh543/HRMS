import Tooltip from '@/components/ui/Tooltip'
import { TbPencil, TbEye } from 'react-icons/tb'
import type { ColumnDef } from '@/components/shared/DataTable'

/* ================= ROW TYPE ================= */

export type UserRow = {
    id: string
    name: string
    email: string
    phone: string
    subLocation: string
    status: string
    loginMethod: string
    address: string
}

/* ================= ACTION HANDLERS ================= */

type UserTableActions = {
    onEdit?: (row: UserRow) => void
    onView?: (row: UserRow) => void
}

/* ================= COLUMN FACTORY ================= */

export const userColumns = (
    actions: UserTableActions
): ColumnDef<UserRow>[] => {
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
}
