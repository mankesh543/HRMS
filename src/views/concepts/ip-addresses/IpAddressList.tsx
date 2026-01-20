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
} from '@/services/IpAddressService'
import endpointConfig from '@/configs/endpoint.config'
import useSWR from 'swr'
import { useSWRConfig } from 'swr'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'

const IpAddressesList = () => {
    const navigate = useNavigate()
    const { mutate } = useSWRConfig()
    const swrKey = endpointConfig.ipAddresses

    const allColumns = useMemo(
        () =>
            ipAddressesColumns({
                onEdit: (row: IpAddressRow) => navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/edit/${row.id}`),
                onView: (row: IpAddressRow) => navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/view/${row.id}`),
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
            await apiBulkDeleteIpAddresses({ ids })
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
            const response = await apiUploadIpAddressesExcel(file)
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

    return (
        <ReusableTable
            title="IP Address"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses/create`)}
            fetchData={apiGetIpAddresses}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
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
