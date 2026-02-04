import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientCompanyColumns } from './columns'
import type { ClientCompanyRow } from './columns'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetClientCompanies,
    apiBulkDeleteClientCompanies,
    apiUploadClientCompaniesExcel,
    apiDownloadClientCompanies,
} from '@/services/ClientCompanyService'
import endpointConfig from '@/configs/endpoint.config'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'


const ClientCompanyList = () => {
    const navigate = useNavigate()

    const { setFilterData, setTableData, tableData, filterData, triggerRefresh } = useReusableTableStore()
    const swrKey = endpointConfig.clientCompanies

    const allColumns = useMemo(
        () =>
            clientCompanyColumns({
                onEdit: (row: ClientCompanyRow) =>
                    navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-company/edit/${row.id}`, {
                        state: { rowData: row }
                    }),
                onView: (row: ClientCompanyRow) =>
                    navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-company/view/${row.id}`, {
                        state: { rowData: row }
                    }),
                onCopy: (row: ClientCompanyRow) =>
                    navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-company/create`, {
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
        return apiBulkDeleteClientCompanies({ ids })
    }

    const handleUpload = async (file: File) => {
        const result = await apiUploadClientCompaniesExcel(file)
        const response = (result as any)?.data || result
        if (response && typeof response === 'object' && 'isBackground' in response && response.isBackground) {
            return response
        }
        triggerRefresh()
        return response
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
        <>
            <ReusableTable
                title="Client Company"
                permissionModule="organization"
                columns={filteredColumns}
                filterColumns={allColumns}
                onAddNew={() => navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-company/create`)}
                fetchData={apiGetClientCompanies}
                swrKey={swrKey}
                onDelete={handleDelete}
                onUpload={handleUpload}
                onDownload={() => apiDownloadClientCompanies(filterData)}
                onReset={() => {
                    setVisibleColumns(
                        allColumns
                            .map((col) => col.id || (col as any).accessorKey)
                            .filter(Boolean),
                    )
                }}
                sideFilter={(onClose: any, defaultValues: any) => (
                    <ReusableVerticalFilter
                        entityKey="clientCompany"
                        defaultValues={defaultValues}
                        mainFields={[
                            { id: 'status', label: 'Status', isMulti: true },
                            { id: 'groupName', label: 'Group Name', type: 'text' },
                        ]}
                        otherFields={[
                            { id: 'companyNo', label: 'Company No.' },
                            { id: 'companyName', label: 'Company Name' },
                            { id: 'companyCode', label: 'Company Code' },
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

        </>
    )
}

export default ClientCompanyList
