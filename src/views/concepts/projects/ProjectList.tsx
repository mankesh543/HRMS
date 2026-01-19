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
} from '@/services/ProjectService'
import endpointConfig from '@/configs/endpoint.config'
import useSWR from 'swr'
import { useSWRConfig } from 'swr'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'

const ProjectList = () => {
    const navigate = useNavigate()
    const { mutate } = useSWRConfig()
    const swrKey = endpointConfig.projects

    const allColumns = useMemo(
        () =>
            projectColumns({
                onEdit: (row: ProjectRow) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/projects/edit/${row.id}`)
                },
                onView: (row: ProjectRow) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/projects/view/${row.id}`)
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
        () =>
            allColumns.filter((col) => {
                const id = col.id || (col as any).accessorKey
                return !id || visibleColumns.includes(id)
            }),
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
            mutate(swrKey)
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
            mutate(swrKey)
        } catch (error: any) {
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message || 'Upload failed'}
                </Notification>
            )
        }
    }

    const handleDownloadTemplate = async () => {
        try {
            const response = await apiGetProjects({ page: 1, limit: 10000 })
            if (response && response.data) {
                const headers = [
                    '#',
                    'PROJECT NO',
                    'PROJECT NAME',
                    'SUBLOCATION NAME',
                    'DEADLINE',
                    'PRIORITY',
                    'STATUS',
                    'REMARK',
                ]

                const csvRows = [headers.join(',')]

                response.data.forEach((item: any, index: number) => {
                    const row = [
                        index + 1,
                        item.projectNo || '',
                        item.projectName || '',
                        item.subLocation?.subLocationName || '',
                        item.deadline ? new Date(item.deadline).toLocaleDateString() : '',
                        item.priority || '',
                        item.status || '',
                        item.remark || '',
                    ]
                    csvRows.push(row.map((val) => `"${val}"`).join(','))
                })

                const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n')
                const encodedUri = encodeURI(csvContent)
                const link = document.createElement('a')
                link.setAttribute('href', encodedUri)
                link.setAttribute('download', 'projects_data.csv')
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
            }
        } catch (error) {
            console.error('Failed to download CSV', error)
            toast.push(
                <Notification title="Error" type="danger">
                    Failed to download CSV
                </Notification>,
            )
        }
    }

    return (
        <ReusableTable
            title="Projects"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/projects/create`)}
            fetchData={apiGetProjects}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
            onDownload={handleDownloadTemplate}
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
