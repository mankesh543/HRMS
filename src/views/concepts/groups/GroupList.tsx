import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { groupColumns } from './columns'
import type { GroupRow } from './columns'
import { GROUP_ROUTES } from '@/constants/route.constant'

const GroupList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            groupColumns({
                onEdit: (row: GroupRow) => navigate(GROUP_ROUTES.edit(row.id)),
                onView: (row: GroupRow) => navigate(GROUP_ROUTES.view(row.id)),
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
            title="Groups"
            columns={filteredColumns}
            onAddNew={() => navigate(GROUP_ROUTES.create)}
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

export default GroupList
