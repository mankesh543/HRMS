import { useState, useMemo } from 'react'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { ipAddressesColumns } from './columns'
import { useNavigate } from 'react-router-dom'
import { IP_ADDRESS_ROUTES } from '@/constants/route.constant'

const IpAddressesList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            ipAddressesColumns({
                onEdit: (row) => navigate(IP_ADDRESS_ROUTES.edit(row.id)),
                onView: (row) => navigate(IP_ADDRESS_ROUTES.view(row.id)),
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
            onAddNew={() => navigate(IP_ADDRESS_ROUTES.create)}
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
