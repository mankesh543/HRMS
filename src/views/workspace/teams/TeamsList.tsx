import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import { teamColumns } from './teamColumns'
import type { TeamRow } from './teamColumns'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetTeams,
    apiBulkDeleteTeams,
    apiUploadTeamsExcel,
    apiDownloadTeams,
} from '@/services/TeamService'
import endpointConfig from '@/configs/endpoint.config'

import ReusableVerticalFilter from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

import useSWR from 'swr'
import { apiGetRolesPermissionsRoles } from '@/services/AccontsService'

const TeamsList = () => {
    const navigate = useNavigate()
    const { setFilterData, setTableData, tableData, filterData, triggerRefresh } = useReusableTableStore()
    const swrKey = endpointConfig.teams

    const { data: rolesData } = useSWR(
        ['/api/rbac/roles'],
        () => apiGetRolesPermissionsRoles<any[]>(),
    )

    const roleOptions = useMemo(() => {
        if (!rolesData) return []
        return rolesData.map((role: any) => ({
            label: role.name,
            value: role.name,
        }))
    }, [rolesData])

    const allColumns = useMemo(
        () =>
            teamColumns({
                onEdit: (row: TeamRow) => {
                    navigate(`${WORKSPACE_PREFIX_PATH}/teams/edit/${row.id}`, {
                        state: { rowData: row }
                    })
                },
                onView: (row: TeamRow) => {
                    navigate(`${WORKSPACE_PREFIX_PATH}/teams/view/${row.id}`, {
                        state: { rowData: row }
                    })
                },
                onCopy: (row: TeamRow) =>
                    navigate(`${WORKSPACE_PREFIX_PATH}/teams/create`, {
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
        return apiBulkDeleteTeams({ ids })
    }

    const handleUpload = async (file: File) => {
        const result = await apiUploadTeamsExcel(file)
        const response = (result as any)?.data || result
        if (response && typeof response === 'object' && 'isBackground' in response && response.isBackground) {
            return response
        }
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
        <ReusableTable
            title="Teams"
            permissionModule="team"
            columns={filteredColumns}
            filterColumns={allColumns}
            onAddNew={() => navigate(`${WORKSPACE_PREFIX_PATH}/teams/create`)}
            fetchData={apiGetTeams}
            swrKey={swrKey}
            onDelete={handleDelete}
            onUpload={handleUpload}
            onDownload={() => apiDownloadTeams(filterData)}
            onReset={() => {
                setVisibleColumns(
                    allColumns
                        .map((col) => col.id || (col as any).accessorKey)
                        .filter(Boolean),
                )
            }}
            sideFilter={(onClose: any, defaultValues: any) => (
                <ReusableVerticalFilter
                    entityKey="team"
                    defaultValues={defaultValues}
                    mainFields={[
                        { id: 'status', label: 'Status', isMulti: true },
                    ]}
                    otherFields={[
                        { id: 'groupName', label: 'Client Group', isMulti: true },
                        { id: 'teamName', label: 'Team Name' },
                        { id: 'teamNo', label: 'Team Number' },
                        { id: 'email', label: 'Email' },
                        { id: 'phone', label: 'Phone' },
                        { id: 'companyName', label: 'Company' },
                        { id: 'locationName', label: 'Location' },
                        { id: 'subLocationName', label: 'SubLocation' },
                        {
                            id: 'roleName',
                            label: 'Role',
                            type: 'select',
                            options: roleOptions
                        },
                        {
                            id: 'loginMethod',
                            label: 'Login Method',
                            type: 'select',
                            options: [
                                { label: 'General', value: 'General' },
                                { label: 'One Time Password', value: 'Otp' },
                                { label: 'IP Address', value: 'Ip_address' },
                                { label: 'IP Address & One Time Password', value: 'Ip_Otp' },
                            ]
                        },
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

export default TeamsList
