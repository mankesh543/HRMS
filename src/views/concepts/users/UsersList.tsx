import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { userColumns } from './columns'
import type { UserRow } from './columns'
import { USER_ROUTES } from '@/constants/route.constant'

const UsersList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            userColumns({
                onEdit: (row: UserRow) => {
                    navigate(USER_ROUTES.edit(row.id))
                },
                onView: (row: UserRow) => {
                    navigate(USER_ROUTES.view(row.id))
                },
            }),
        [navigate],
    )

    const [visibleColumns, setVisibleColumns] = useState<string[]>(() =>
        allColumns
            .map((col) => col.id || (col as any).accessorKey)
            .filter(Boolean),
    )

    const filteredColumns = useMemo(
        () =>
            allColumns.filter((col) => {
                const id = col.id || (col as any).accessorKey
                return !id || visibleColumns.includes(id)
            }),
        [allColumns, visibleColumns],
    )

    return (
        <ReusableTable
            title="Users"
            columns={filteredColumns}
            onAddNew={() => navigate(USER_ROUTES.create)}
            actionTools={
                <ColumnSelector
                    columns={allColumns}
                    visibleColumns={visibleColumns}
                    onColumnChange={setVisibleColumns}
                />
            }
        />
    )
}

export default UsersList
