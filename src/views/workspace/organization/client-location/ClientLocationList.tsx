import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientLocationColumns } from './columns'
import type { ClientLocationRow } from './columns'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetClientLocations,
    apiBulkDeleteClientLocations,
    apiUploadClientLocationsExcel,
    apiDownloadClientLocations,
} from '@/services/ClientLocationService'
import endpointConfig from '@/configs/endpoint.config'
import useSWR from 'swr'
import { useSWRConfig } from 'swr'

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
                    navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-location/edit/${row.id}`, {
                        state: { rowData: row }
                    }),
                onView: (row: ClientLocationRow) =>
                    navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-location/view/${row.id}`, {
                        state: { rowData: row }
                    }),
                onCopy: (row: ClientLocationRow) =>
                    navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-location/create`, {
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

    const handleDelete = (items: any[]) => {
        const ids = items.map((item) => item.id)
        return apiBulkDeleteClientLocations({ ids })
    }

    const handleUpload = async (file: File) => {
        const result = await apiUploadClientLocationsExcel(file)
        const response = (result as any)?.data || result
        if (response && typeof response === 'object' && 'isBackground' in response && response.isBackground) {
            return response
        }
        return response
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
            onAddNew={() => navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-location/create`)}
            fetchData={apiGetClientLocations}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
            onDownload={() => apiDownloadClientLocations(filterData)}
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
