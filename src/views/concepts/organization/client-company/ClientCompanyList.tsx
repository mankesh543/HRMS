import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientCompanyColumns } from './columns'
import type { ClientCompanyRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetClientCompanies,
    apiBulkDeleteClientCompanies,
    apiUploadClientCompaniesExcel,
} from '@/services/ClientCompanyService'
import endpointConfig from '@/configs/endpoint.config'
import useSWR from 'swr'
import { useSWRConfig } from 'swr'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'

const ClientCompanyList = () => {
    const navigate = useNavigate()
    const { mutate } = useSWRConfig()
    const swrKey = endpointConfig.clientCompanies

    const allColumns = useMemo(
        () =>
            clientCompanyColumns({
                onEdit: (row: ClientCompanyRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-company/edit/${row.id}`),
                onView: (row: ClientCompanyRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-company/view/${row.id}`),
                onCopy: (row: ClientCompanyRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-company/create`, {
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
            await apiBulkDeleteClientCompanies({ ids })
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
            const response = await apiUploadClientCompaniesExcel(file)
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
            // Fetch all data
            const response = await apiGetClientCompanies({ page: 1, limit: 10000 })
            const data = response.data || []

            // Define headers with # at the start
            const headers = ['#', 'COMPANY NO', 'COMPANY NAME', 'COMPANY CODE', 'GROUP NAME', 'ADDRESS', 'STATUS', 'REMARK']

            // Map data to CSV rows with row numbers
            const rows = data.map((item: any, index: number) => [
                index + 1, // Row number
                item.companyNo || '',
                item.companyName || '',
                item.companyCode || '',
                item.group?.groupName || '',
                item.address || '',
                item.status || '',
                item.remark || ''
            ])

            // Create CSV content
            const csvContent = [
                headers.join(','),
                ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
            ].join('\n')

            // Download
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
            const link = document.createElement('a')
            const url = URL.createObjectURL(blob)
            link.setAttribute('href', url)
            link.setAttribute('download', `client_company_${new Date().toISOString().split('T')[0]}.csv`)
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
            title="Client Company"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-company/create`)}
            fetchData={apiGetClientCompanies}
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

export default ClientCompanyList
