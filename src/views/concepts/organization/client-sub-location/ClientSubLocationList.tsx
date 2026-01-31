import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientSubLocationColumns } from './columns'
import type { ClientSubLocationRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetSubLocations,
    apiBulkDeleteSubLocations,
    apiUploadSubLocationsExcel,
    apiDownloadSubLocations,
} from '@/services/SubLocationService'
import endpointConfig from '@/configs/endpoint.config'
import useSWR from 'swr'
import { useSWRConfig } from 'swr'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

const ClientSubLocationList = () => {
    const navigate = useNavigate()
    const { mutate } = useSWRConfig()
    const swrKey = endpointConfig.subLocations

    const { setFilterData, setTableData, tableData, filterData } = useReusableTableStore()

    const allColumns = useMemo(
        () =>
            clientSubLocationColumns({
                onEdit: (row: ClientSubLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/edit/${row.id}`, {
                        state: { rowData: row }
                    }),
                onView: (row: ClientSubLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/view/${row.id}`, {
                        state: { rowData: row }
                    }),
                onCopy: (row: ClientSubLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/create`, {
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
            await apiBulkDeleteSubLocations({ ids })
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
            const response = await apiUploadSubLocationsExcel(file)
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
        if (mappedFilters.location) {
            mappedFilters.locationId = mappedFilters.location
            delete mappedFilters.location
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
            title="Client Sub Location"
            permissionModule="organization"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/create`)}
            fetchData={apiGetSubLocations}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
            onDownload={() => apiDownloadSubLocations({ ...tableData, ...filterData })}
            onReset={() => {
                setVisibleColumns(
                    allColumns
                        .map((col) => col.id || (col as any).accessorKey)
                        .filter(Boolean),
                )
            }}
            sideFilter={(onClose: any, defaultValues: any) => (
                <ReusableVerticalFilter
                    entityKey="clientSubLocation"
                    defaultValues={defaultValues}
                    mainFields={[
                        { id: 'status', label: 'Status', isMulti: true },
                        { id: 'groupName', label: 'Group Name', type: 'text' },
                        { id: 'companyName', label: 'Company', type: 'text' },
                        { id: 'locationName', label: 'Location', type: 'text' },
                        { id: 'subLocationName', label: 'Sublocation', type: 'text' },
                    ]}
                    otherFields={[
                        { id: 'subLocationNo', label: 'SubLocation No.' },
                        { id: 'subLocationCode', label: 'SubLocation Code' },
                        { id: 'address', label: 'Address' },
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

export default ClientSubLocationList
