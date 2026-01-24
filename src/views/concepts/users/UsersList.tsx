import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { userColumns } from './columns'
import type { UserRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetTeams,
    apiBulkDeleteTeams,
    apiUploadTeamsExcel,
} from '@/services/TeamService'
import endpointConfig from '@/configs/endpoint.config'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

const UsersList = () => {
    const navigate = useNavigate()
    const { setFilterData, setTableData, tableData, triggerRefresh } = useReusableTableStore()
    const swrKey = endpointConfig.teams

    const allColumns = useMemo(
        () =>
            userColumns({
                onEdit: (row: UserRow) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/users/edit/${row.id}`, {
                        state: { rowData: row }
                    })
                },
                onView: (row: UserRow) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/users/view/${row.id}`, {
                        state: { rowData: row }
                    })
                },
                onCopy: (row: UserRow) =>
                    navigate(`${CONCEPTS_PREFIX_PATH}/users/create`, {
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
            await apiBulkDeleteTeams({ ids })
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
            const response = await apiUploadTeamsExcel(file)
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
            title="Teams"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/users/create`)}
            fetchData={apiGetTeams}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
            onReset={() => {
                setVisibleColumns(
                    allColumns
                        .map((col) => col.id || (col as any).accessorKey)
                        .filter(Boolean),
                )
            }}
            sideFilter={(onClose: any, defaultValues: any) => (
                <ReusableVerticalFilter
                    entityKey="user"
                    defaultValues={defaultValues}
                    mainFields={[
                        { id: 'status', label: 'Status', isMulti: true },
                    ]}
                    otherFields={[
                        { id: 'clientGroup', label: 'Client Group', isMulti: true },
                        { id: 'name', label: 'Team Name' },
                        { id: 'teamNo', label: 'Team Number' },
                        { id: 'email', label: 'Email' },
                        { id: 'phone', label: 'Phone' },
                        { id: 'company', label: 'Company' },
                        { id: 'location', label: 'Location' },
                        { id: 'sublocation', label: 'SubLocation' },
                        { id: 'taskAssignPermission', label: 'Task Permission' },
                        { id: 'loginMethod', label: 'Login Method' },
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

export default UsersList
