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
            header: 'Action',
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
            header: '#',
            // accessorKey: '#',
        },
        {
            header: 'User No.',
            accessorKey: 'userNo',
        },
        {
            header: 'User Name',
            accessorKey: 'userName',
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
            header: 'Task Assign',
            accessorKey: 'taskAssign',
        },
        {
            header: 'Client Group',
            accessorKey: 'clientGroup',
        },
        {
            header: 'Company',
            accessorKey: 'company',
        },
        {
            header: 'Location',
            accessorKey: 'location',
        },
        {
            header: 'SubLocation',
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
            header: 'Location',
            accessorKey: 'location',
        },
        {
            header: 'Last Active',
            accessorKey: 'lastActive',
        },
        {
            header: 'Remark',
            accessorKey: 'remark',
        },
    ]
}
