import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientGroupColumns } from './columns'
import type { ClientGroupRow } from './columns'
import { CLIENT_GROUP_ROUTES } from '@/constants/route.constant'

const ClientGroupList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            clientGroupColumns({
                onEdit: (row: ClientGroupRow) =>
                    navigate(CLIENT_GROUP_ROUTES.edit(row.id)),
                onView: (row: ClientGroupRow) =>
                    navigate(CLIENT_GROUP_ROUTES.view(row.id)),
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
            title="Client Group"
            columns={filteredColumns}
            onAddNew={() => navigate(CLIENT_GROUP_ROUTES.create)}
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

export default ClientGroupList
