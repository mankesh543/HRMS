import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientCompanyColumns } from './columns'
import type { ClientCompanyRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

const ClientCompanyList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            clientCompanyColumns({
                onEdit: (row: ClientCompanyRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-company/edit/${row.id}`),
                onView: (row: ClientCompanyRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-company/view/${row.id}`),
                onCopy: (row: ClientCompanyRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-company/create`, {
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
            title="Company"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-company/create`)}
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
