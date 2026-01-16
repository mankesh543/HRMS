import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { clientGroupColumns } from './columns'
import type { ClientGroupRow } from './columns'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

import { toast, Notification } from '@/components/ui'
import { mutate } from 'swr'
import { apiGetClientGroups, apiUploadClientGroupsExcel } from '@/services/ClientGroupService'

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
                toast.push(
                    <Notification title="Success" type="success">
                        Successfully uploaded {response.success} records!
                    </Notification>
                )
                // Refresh the table data without reload
                mutate('client-groups')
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
