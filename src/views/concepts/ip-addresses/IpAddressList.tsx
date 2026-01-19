import { useState, useMemo } from 'react'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { ipAddressesColumns } from './columns'
import { useNavigate } from 'react-router-dom'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

const IpAddressesList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            ipAddressesColumns({
                onEdit: (row) => navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/edit/${row.id}`),
                onView: (row) => navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/view/${row.id}`),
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
            title="IP Address"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/create`)}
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

export default IpAddressesList
