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

const ClientGroupList = () => {
    const navigate = useNavigate()

    const allColumns = useMemo(
        () =>
            clientGroupColumns({
                onEdit: (row: ClientGroupRow) =>
                    navigate(
                        `${CONCEPTS_PREFIX_PATH}/organization/client-group/edit/${row.id}`,
                    ),
                onView: (row: ClientGroupRow) =>
                    navigate(
                        `${CONCEPTS_PREFIX_PATH}/organization/client-group/view/${row.id}`,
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
        () =>
            allColumns.filter((col) => {
                const id = col.id || (col as any).accessorKey
                return !id || visibleColumns.includes(id)
            }),
        [allColumns, visibleColumns],
    )

    const handleUpload = async (file: File) => {
        try {
            const response = await apiUploadClientGroupsExcel(file)
            if (response) {
                if (response) {
                    const type = response.failed > 0 ? 'warning' : 'success'
                    const title = response.failed > 0 ? 'Upload Completed with Issues' : 'Success'

                    toast.push(
                        <Notification title={title} type={type}>
                            <div>
                                <p>Successfully uploaded: {response.success}</p>
                                {response.failed > 0 && <p>Failed/Duplicate: {response.failed}</p>}
                            </div>
                        </Notification>
                    )
                    // Refresh the table data without reload
                    mutate('client-groups')
                }
            }
        } catch (error: any) {
            console.error('Upload error details:', error)
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message || 'Upload failed'}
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
                mutate('client-groups')
            }
        } catch (error: any) {
            // Let ReusableTableSelected handle specific UI error states if needed,
            // or we can handle it here. 
            // Currently ReusableTableSelected shows a generic error toast if promise rejects.
            console.error('Delete error:', error)
            throw error
        }
    }

    return (
        <ReusableTable
            title="Client Group"
            columns={filteredColumns}
            onAddNew={() =>
                navigate(
                    `${CONCEPTS_PREFIX_PATH}/organization/client-group/create`,
                )
            }
            fetchData={apiGetClientGroups}
            swrKey="client-groups"
            onUpload={handleUpload}
            onDelete={handleDelete}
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
