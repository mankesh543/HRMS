import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { projectColumns } from './column'
import type { ProjectRow } from './column'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetProjects,
    apiBulkDeleteProjects,
    apiUploadProjectsExcel,
    apiDownloadProjects,
} from '@/services/ProjectService'
import endpointConfig from '@/configs/endpoint.config'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

const ProjectList = () => {
    const navigate = useNavigate()
    const swrKey = endpointConfig.projects

    const { setFilterData, setTableData, tableData, filterData, triggerRefresh } = useReusableTableStore()

    const allColumns = useMemo(
        () =>
            projectColumns({
                onEdit: (row: ProjectRow) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/projects/edit/${row.id}`, {
                        state: { rowData: row }
                    })
                },
                onView: (row: ProjectRow) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/projects/view/${row.id}`, {
                        state: { rowData: row }
                    })
                },
                onCopy: (row: ProjectRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/projects/create`, {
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
        () => {
            const colMap = new Map(allColumns.map((col) => [col.id || (col as any).accessorKey, col]))
            return visibleColumns
                .map((id) => colMap.get(id))
                .filter(Boolean) as any[]
        },
        [allColumns, visibleColumns],
    )

    const handleDelete = async (items: any[]) => {
        try {
            const ids = items.map((item) => item.id)
            await apiBulkDeleteProjects({ ids })
            toast.push(
                <Notification title="Success" type="success">
                    {items.length} records deleted successfully
                </Notification>
            )
            triggerRefresh()
        } catch (error: any) {
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message || 'Failed to delete records'}
                </Notification>
            )
        }
    }

    const handleUpload = async (file: File) => {
        try {
            const response = await apiUploadProjectsExcel(file)
            toast.push(
                <Notification title="Success" type="success">
                    {response.success} records uploaded successfully
                </Notification>
            )
            triggerRefresh()
        } catch (error: any) {
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message || 'Upload failed'}
                </Notification>
            )
        }
    }

    const handleFilterChange = (filters: Record<string, any>) => {
        setFilterData(filters)
        setTableData({ ...tableData, pageIndex: 1 })
    }

    const handleReset = () => {
        setFilterData({})
        setTableData({ ...tableData, pageIndex: 1 })
    }

    return (
        <ReusableTable
            title="Projects"
            permissionModule="project"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/projects/create`)}
            fetchData={apiGetProjects}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
            onDownload={() => apiDownloadProjects({ ...tableData, ...filterData })}
            onReset={() => {
                setVisibleColumns(
                    allColumns
                        .map((col) => col.id || (col as any).accessorKey)
                        .filter(Boolean),
                )
            }}
            sideFilter={(onClose: any, defaultValues: any) => (
                <ReusableVerticalFilter
                    entityKey="project"
                    defaultValues={defaultValues}
                    mainFields={[
                        { id: 'status', label: 'Status', isMulti: true },
                        { id: 'groupName', label: 'Group Name', type: 'text' },
                        { id: 'companyName', label: 'Company', type: 'text' },
                        { id: 'locationName', label: 'Location', type: 'text' },
                        { id: 'subLocationName', label: 'Sublocation', type: 'text' },
                    ]}
                    otherFields={[
                        { id: 'priority', label: 'Priority', isMulti: true },
                        { id: 'projectNo', label: 'Project No.' },
                        { id: 'projectName', label: 'Project Name' },
                        { id: 'deadline', label: 'Deadline', type: 'datetime' },
                        { id: 'remark', label: 'Remark' },
                    ]}
                    onFilterChange={handleFilterChange}
                    onReset={handleReset}
                    onClose={onClose}
                />
            )}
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
