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
import useSWR from 'swr'
import { useSWRConfig } from 'swr'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'

const UsersList = () => {
    const navigate = useNavigate()
    const { mutate } = useSWRConfig()
    const swrKey = endpointConfig.teams

    const allColumns = useMemo(
        () =>
            userColumns({
                onEdit: (row: UserRow) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/users/edit/${row.id}`)
                },
                onView: (row: UserRow) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/users/view/${row.id}`)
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
            await apiBulkDeleteTeams({ ids })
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
            const response = await apiUploadTeamsExcel(file)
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
            title="Teams"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${CONCEPTS_PREFIX_PATH}/users/create`)}
            fetchData={apiGetTeams}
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

export default UsersList
