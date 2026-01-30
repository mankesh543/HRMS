import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientGroupColumns } from './columns'
import type { ClientGroupRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

import { toast, Notification } from '@/components/ui'
import { mutate } from 'swr'
import { apiGetClientGroups, apiUploadClientGroupsExcel, apiBulkDeleteClientGroups } from '@/services/ClientGroupService'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import ReusableVerticalFilter, { FilterField } from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import PermissionCheck from '@/components/shared/PermissionCheck'

const ClientGroupList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            clientGroupColumns({
                onEdit: (row: ClientGroupRow) =>
                    navigate(
                        `${CONCEPTS_PREFIX_PATH}/organization/client-group/edit/${row.id}`,
                        { state: { rowData: row } }
                    ),
                onView: (row: ClientGroupRow) =>
                    navigate(
                        `${CONCEPTS_PREFIX_PATH}/organization/client-group/view/${row.id}`,
                        { state: { rowData: row } }
                    ),
                onCopy: (row: ClientGroupRow) =>
                    navigate(
                        `${CONCEPTS_PREFIX_PATH}/organization/client-group/create`,
                        { state: { copyFrom: row } }
                    ),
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

    const handleUpload = async (file: File) => {
        try {
            console.log('Starting upload for file:', file.name);
            const response = await apiUploadClientGroupsExcel(file)

            console.log('Upload Response received:', response);

            if (response) {
                const successCount = Number(response.success) || 0;
                const failedCount = Number(response.failed) || 0;

                console.log(`Success: ${successCount}, Failed: ${failedCount}`);

                if (failedCount > 0 && successCount === 0) {
                    toast.push(
                        <Notification title="Upload Failed" type="danger" duration={10000}>
                            <div className="text-sm">
                                <p className="font-bold text-red-600 mb-1">{failedCount} record(s) failed.</p>
                                <p>No records were created.</p>
                                <p className="mt-1">Possible issues:</p>
                                <ul className="list-disc pl-4 mt-1">
                                    <li>Incorrect File Columns (Need: Group Name, Group Code)</li>
                                    <li>Invalid Status values (Must be Active/Inactive)</li>
                                    <li>Duplicate data</li>
                                </ul>
                            </div>
                        </Notification>
                    )
                } else if (failedCount > 0) {
                    toast.push(
                        <Notification title="Partial Success" type="warning" duration={7000}>
                            <div>
                                <p>Created: {successCount}</p>
                                <p>Failed: {failedCount}</p>
                                <p className="text-xs mt-1">Check console for error details.</p>
                            </div>
                        </Notification>
                    )
                } else if (successCount > 0) {
                    toast.push(
                        <Notification title="Upload Successful" type="success">
                            <div>
                                <p>Successfully created {successCount} client groups.</p>
                            </div>
                        </Notification>
                    )
                } else {
                    toast.push(
                        <Notification title="Upload Failed" type="danger">
                            <div>
                                <p className="font-bold">File processed but no data found.</p>
                                <p className="text-sm mt-1">Please ensure the file is a valid Excel/CSV and follows the correct template.</p>
                            </div>
                        </Notification>
                    )
                }

                // Refresh the table data
                triggerRefresh()
            } else {
                throw new Error('No response received from server.')
            }
        } catch (error: any) {
            console.error('Upload catch error:', error)
            // const errorMessage = error?.response?.data?.message || error.message || 'Upload failed';

            toast.push(
                <Notification title="Upload Error" type="danger" duration={10000}>
                    <div className="text-sm">
                        {/* <p className="font-bold">{errorMessage}</p> */}
                        <p className="mt-1">Invalid Format</p>
                    </div>
                </Notification>
            )
        }
    }

    const handleDelete = async (items: any[]) => {
        try {
            const ids = items.map((item) => item.id)
            const response = await apiBulkDeleteClientGroups({ ids })

            if (response && (response.success > 0 || response.results?.length > 0)) {
                toast.push(
                    <Notification title="Success" type="success">
                        Deleted {response.success} items successfully.
                    </Notification>
                )
                // ReusableTableSelected calls mutate with new list, 
                // but we also trigger SWR revalidation to be safe/sync
                triggerRefresh()
            }
        } catch (error: any) {
            // Let ReusableTableSelected handle specific UI error states if needed,
            // or we can handle it here. 
            // Currently ReusableTableSelected shows a generic error toast if promise rejects.
            console.error('Delete error:', error)
            throw error
        }
    }

    const { setFilterData, setTableData, tableData, triggerRefresh } = useReusableTableStore()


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
            title="Client Group"
            columns={filteredColumns}
            filterColumns={allColumns}
            permissionModule="organization"
            onAddNew={() =>
                navigate(
                    `${CONCEPTS_PREFIX_PATH}/organization/client-group/create`,
                )
            }
            fetchData={apiGetClientGroups}
            swrKey="client-groups"
            onUpload={handleUpload}
            onDelete={handleDelete}
            onReset={() => {
                setVisibleColumns(
                    allColumns
                        .map((col) => col.id || (col as any).accessorKey)
                        .filter(Boolean),
                )
            }}
            sideFilter={(onClose: any, defaultValues: any) => (
                <ReusableVerticalFilter
                    entityKey="clientGroup"
                    defaultValues={defaultValues}
                    mainFields={[
                        { id: 'status', label: 'Status', isMulti: true },
                        { id: 'country', label: 'Country', isMulti: true },
                    ]}
                    otherFields={[
                        { id: 'groupNo', label: 'Group No.' },
                        { id: 'groupName', label: 'Group Name' },
                        { id: 'groupCode', label: 'Group Code' },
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

export default ClientGroupList
