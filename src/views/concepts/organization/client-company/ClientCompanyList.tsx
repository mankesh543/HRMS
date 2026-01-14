import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientCompanyColumns } from './columns'
import type { ClientCompanyRow } from './columns'
import { CLIENT_COMPANY_ROUTES } from '@/constants/route.constant'

const ClientCompanyList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            clientCompanyColumns({
                onEdit: (row: ClientCompanyRow) =>
                    navigate(CLIENT_COMPANY_ROUTES.edit(row.id)),
                onView: (row: ClientCompanyRow) =>
                    navigate(CLIENT_COMPANY_ROUTES.view(row.id)),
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
            title="Client Company"
            columns={filteredColumns}
            onAddNew={() => navigate(CLIENT_COMPANY_ROUTES.create)}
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

export default ClientCompanyList
