import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { groupColumns } from './columns'
import type { GroupRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetGroups,
    apiBulkDeleteGroups,
    apiUploadGroupsExcel,
    apiDownloadGroups,
} from '@/services/GroupService'
import endpointConfig from '@/configs/endpoint.config'
import useSWR from 'swr'
import { useSWRConfig } from 'swr'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

const GroupList = () => {
    const navigate = useNavigate()
    const { mutate } = useSWRConfig()
    const swrKey = endpointConfig.groups

    const { setFilterData, setTableData, tableData, filterData } = useReusableTableStore()

    const allColumns = useMemo(
        () =>
            groupColumns({
                onEdit: (row: GroupRow) => navigate(`${CONCEPTS_PREFIX_PATH}/groups/edit/${row.id}`, {
                    state: { rowData: row }
                }),
                onView: (row: GroupRow) => navigate(`${CONCEPTS_PREFIX_PATH}/groups/view/${row.id}`, {
                    state: { rowData: row }
                }),
                onCopy: (row: GroupRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/groups/create`, {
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
            await apiBulkDeleteGroups({ ids })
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
            const response = await apiUploadGroupsExcel(file)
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
        if (mappedFilters.clientGroup) {
            mappedFilters.clientGroupIds = Array.isArray(mappedFilters.clientGroup) ? mappedFilters.clientGroup : [mappedFilters.clientGroup]
            delete mappedFilters.clientGroup
        }
        if (mappedFilters.company) {
            mappedFilters.companyIds = Array.isArray(mappedFilters.company) ? mappedFilters.company : [mappedFilters.company]
            delete mappedFilters.company
        }
        if (mappedFilters.location) {
            mappedFilters.locationIds = Array.isArray(mappedFilters.location) ? mappedFilters.location : [mappedFilters.location]
            delete mappedFilters.location
        }
        if (mappedFilters.sublocation) {
            mappedFilters.subLocationIds = Array.isArray(mappedFilters.sublocation) ? mappedFilters.sublocation : [mappedFilters.sublocation]
            delete mappedFilters.sublocation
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
            title="Groups"
            permissionModule="group"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/groups/create`)}
            fetchData={apiGetGroups}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
            onDownload={() => apiDownloadGroups({ ...tableData, ...filterData })}
            onReset={() => {
                setVisibleColumns(
                    allColumns
                        .map((col) => col.id || (col as any).accessorKey)
                        .filter(Boolean),
                )
            }}
            sideFilter={(onClose: any, defaultValues: any) => (
                <ReusableVerticalFilter
                    entityKey="group"
                    defaultValues={defaultValues}
                    mainFields={[
                        { id: 'status', label: 'Status', isMulti: true },
                    ]}
                    otherFields={[
                        { id: 'clientGroup', label: 'Client Group', isMulti: true },
                        { id: 'groupNo', label: 'Group No.' },
                        { id: 'name', label: 'Group Name' },
                        { id: 'company', label: 'Company' },
                        { id: 'location', label: 'Location' },
                        { id: 'sublocation', label: 'Sub Location' },
                        { id: 'note', label: 'Remark' },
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

export default GroupList
