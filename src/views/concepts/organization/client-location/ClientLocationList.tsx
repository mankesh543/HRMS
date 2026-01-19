import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientLocationColumns } from './columns'
import type { ClientLocationRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

const ClientLocationList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            clientLocationColumns({
                onEdit: (row: ClientLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/edit/${row.id}`),
                onView: (row: ClientLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/view/${row.id}`),
                onCopy: (row: ClientLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/create`, {
                        state: { copyFrom: row }
                    }),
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
            title="Location"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/create`)}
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

export default ClientLocationList
