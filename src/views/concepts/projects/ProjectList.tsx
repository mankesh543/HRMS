import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { projectColumns } from './column'
import type { ProjectRow } from './column'
import { PROJECT_ROUTES } from '@/constants/route.constant'

const ProjectList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            projectColumns({
                onEdit: (row: ProjectRow) => {
                    navigate(PROJECT_ROUTES.edit(row.id))
                },
                onView: (row: ProjectRow) => {
                    navigate(PROJECT_ROUTES.view(row.id))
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
            title="Projects"
            columns={filteredColumns}
            onAddNew={() => navigate(PROJECT_ROUTES.create)}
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

export default ProjectList
