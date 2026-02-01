import { useState, useMemo } from 'react'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { ipAddressesColumns } from './columns'
import type { IpAddressRow } from './columns'
import { useNavigate } from 'react-router-dom'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetIpAddresses,
    apiBulkDeleteIpAddresses,
    apiUploadIpAddressesExcel,
    apiDownloadIpAddresses,
} from '@/services/IpAddressService'
import endpointConfig from '@/configs/endpoint.config'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

const IpAddressesList = () => {
    const navigate = useNavigate()
    const { setFilterData, setTableData, tableData, filterData, triggerRefresh } = useReusableTableStore()
    const swrKey = endpointConfig.ipAddresses

    const allColumns = useMemo(
        () =>
            ipAddressesColumns({
                onEdit: (row: IpAddressRow) => navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/edit/${row.id}`, {
                    state: { rowData: row }
                }),
                onView: (row: IpAddressRow) => navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/view/${row.id}`, {
                    state: { rowData: row }
                }),
                onCopy: (row: IpAddressRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/create`, {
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
            await apiBulkDeleteIpAddresses({ ids })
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
            const response = await apiUploadIpAddressesExcel(file)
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
            title="IP Address"
            permissionModule="ip_address"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/create`)}
            fetchData={apiGetIpAddresses}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
            onDownload={() => apiDownloadIpAddresses({ ...tableData, ...filterData })}
            onReset={() => {
                setVisibleColumns(
                    allColumns
                        .map((col) => col.id || (col as any).accessorKey)
                        .filter(Boolean),
                )
            }}
            sideFilter={(onClose: any, defaultValues: any) => (
                <ReusableVerticalFilter
                    entityKey="ipAddress"
                    defaultValues={defaultValues}
                    mainFields={[
                        {
                            id: 'status',
                            label: 'Status',
                            isMulti: true,
                            options: [
                                { label: 'Active', value: 'Active' },
                                { label: 'Inactive', value: 'Inactive' },
                            ],
                        },
                        { id: 'groupName', label: 'Group', type: 'text' },
                        { id: 'companyName', label: 'Company', type: 'text' },
                        { id: 'locationName', label: 'Location', type: 'text' },
                        { id: 'subLocationName', label: 'Sublocation', type: 'text' },
                    ]}
                    otherFields={[
                        { id: 'ipNo', label: 'IP No.' },
                        { id: 'ipAddress', label: 'IP Address' },
                        { id: 'ipAddressName', label: 'IP Address Name' },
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

export default IpAddressesList
