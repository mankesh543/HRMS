import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientSubLocationColumns } from './columns'
import type { ClientSubLocationRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

const ClientSubLocationList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            clientSubLocationColumns({
                onEdit: (row: ClientSubLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/edit/${row.id}`),
                onView: (row: ClientSubLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/view/${row.id}`),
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
            title="SubLocation"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/create`)}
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

export default ClientSubLocationList
