import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientGroupColumns } from './columns'
import type { ClientGroupRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

import { apiGetClientGroups } from '@/services/ClientGroupService'

const ClientGroupList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            clientGroupColumns({
                onEdit: (row: ClientGroupRow) =>
                    navigate(
                        `${CONCEPTS_PREFIX_PATH}/organization/client-group/edit/${row.id}`,
                    ),
                onView: (row: ClientGroupRow) =>
                    navigate(
                        `${CONCEPTS_PREFIX_PATH}/organization/client-group/view/${row.id}`,
                    ),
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
            onAddNew={() =>
                navigate(
                    `${CONCEPTS_PREFIX_PATH}/organization/client-group/create`,
                )
            }
            fetchData={apiGetClientGroups}
            swrKey="client-groups"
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
