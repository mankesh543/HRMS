import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientLocationColumns } from './columns'
import type { ClientLocationRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetClientLocations,
    apiBulkDeleteClientLocations,
    apiUploadClientLocationsExcel,
    apiDownloadClientLocations,
} from '@/services/ClientLocationService'
import endpointConfig from '@/configs/endpoint.config'
import useSWR from 'swr'
import { useSWRConfig } from 'swr'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

const ClientLocationList = () => {
    const navigate = useNavigate()
    const { mutate } = useSWRConfig()
    const swrKey = endpointConfig.clientLocations

    const { setFilterData, setTableData, tableData, filterData } = useReusableTableStore()

    const allColumns = useMemo(
        () =>
            clientLocationColumns({
                onEdit: (row: ClientLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/edit/${row.id}`, {
                        state: { rowData: row }
                    }),
                onView: (row: ClientLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/view/${row.id}`, {
                        state: { rowData: row }
                    }),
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
            await apiBulkDeleteClientLocations({ ids })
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
            const response = await apiUploadClientLocationsExcel(file)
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

    const handleFilterChange = (filters: Record<string, any>) => {
        const mappedFilters = { ...filters }
        if (mappedFilters.company) {
            mappedFilters.companyId = mappedFilters.company
            delete mappedFilters.company
        }
        setFilterData(mappedFilters)
        setTableData({ ...tableData, pageIndex: 1 })
    }

    const handleReset = () => {
        setFilterData({})
        setTableData({ ...tableData, pageIndex: 1 })
    }

    return (
        <ReusableTable
            title="Client Location"
            permissionModule="organization"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/create`)}
            fetchData={apiGetClientLocations}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
            onDownload={() => apiDownloadClientLocations({ ...tableData, ...filterData })}
            onReset={() => {
                setVisibleColumns(
                    allColumns
                        .map((col) => col.id || (col as any).accessorKey)
                        .filter(Boolean),
                )
            }}
            sideFilter={(onClose: any, defaultValues: any) => (
                <ReusableVerticalFilter
                    entityKey="clientLocation"
                    defaultValues={defaultValues}
                    mainFields={[
                        { id: 'status', label: 'Status', isMulti: true },
                        { id: 'groupName', label: 'Group Name', type: 'text' },
                        { id: 'companyName', label: 'Company Name', type: 'text' },
                        { id: 'locationName', label: 'Location Name', type: 'text' },
                        { id: 'subLocationName', label: 'Sublocation Name', type: 'text' },
                    ]}
                    otherFields={[
                        { id: 'priority', label: 'Priority' },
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

export default ClientLocationList
