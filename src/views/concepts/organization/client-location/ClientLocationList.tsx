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
} from '@/services/ClientLocationService'
import endpointConfig from '@/configs/endpoint.config'
import useSWR from 'swr'
import { useSWRConfig } from 'swr'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'

const ClientLocationList = () => {
    const navigate = useNavigate()
    const { mutate } = useSWRConfig()
    const swrKey = endpointConfig.clientLocations

    const allColumns = useMemo(
        () =>
            clientLocationColumns({
                onEdit: (row: ClientLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/edit/${row.id}`),
                onView: (row: ClientLocationRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/view/${row.id}`),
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

    const handleDownloadTemplate = async () => {
        try {
            const response = await apiGetClientLocations({ page: 1, limit: 10000 })
            const data = response.data || []


            const headers = ['#', 'LOCATION NO', 'LOCATION NAME', 'LOCATION CODE', 'COMPANY NAME', 'ADDRESS', 'STATUS', 'REMARK']

            const rows = data.map((item: any, index: number) => [
                index + 1, // Row number
                item.locationNo || '',
                item.locationName || '',
                item.locationCode || '',
                item.company?.companyName || '',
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
            link.setAttribute('download', `client_location_${new Date().toISOString().split('T')[0]}.csv`)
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
            title="Client Location"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location/create`)}
            fetchData={apiGetClientLocations}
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

export default ClientLocationList
