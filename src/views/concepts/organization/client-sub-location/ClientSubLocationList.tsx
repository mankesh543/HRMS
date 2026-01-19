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
} from '@/services/SubLocationService'
import endpointConfig from '@/configs/endpoint.config'
import useSWR from 'swr'
import { useSWRConfig } from 'swr'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'

const ClientSubLocationList = () => {
    const navigate = useNavigate()
    const { mutate } = useSWRConfig()
    const swrKey = endpointConfig.subLocations

    const allColumns = useMemo(
        () =>
            clientSubLocationColumns({
                onEdit: (row: ClientSubLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/edit/${row.id}`),
                onView: (row: ClientSubLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/view/${row.id}`),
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

    const handleDownloadTemplate = async () => {
        try {
            const response = await apiGetSubLocations({ page: 1, limit: 10000 })
            const data = response.data || []

            const headers = ['#', 'SUBLOCATION NO', 'SUBLOCATION NAME', 'SUBLOCATION CODE', 'LOCATION NAME', 'ADDRESS', 'STATUS', 'REMARK']

            const rows = data.map((item: any, index: number) => [
                index + 1, // Row number
                item.subLocationNo || '',
                item.subLocationName || '',
                item.subLocationCode || '',
                item.location?.locationName || '',
                item.address || '',
                item.status || '',
                item.remark || ''
            ])

            const csvContent = [
                headers.join(','),
                ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
            ].join('\n')

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
            const link = document.createElement('a')
            const url = URL.createObjectURL(blob)
            link.setAttribute('href', url)
            link.setAttribute('download', `client_sub_location_${new Date().toISOString().split('T')[0]}.csv`)
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)

            toast.push(
                <Notification title="Success" type="success">
                    Downloaded {data.length} records
                </Notification>
            )
        } catch (error: any) {
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message || 'Download failed'}
                </Notification>
            )
        }
    }

    return (
        <ReusableTable
            title="Client Sub Location"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-sub-location/create`)}
            fetchData={apiGetSubLocations}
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

export default ClientSubLocationList
