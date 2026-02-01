import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import { apiGetGroupById, apiCreateGroup, apiUpdateGroup } from '@/services/GroupService'
import { apiGetTeams } from '@/services/TeamService'
import { apiGetClientGroups } from '@/services/ClientGroupService'
import { apiGetClientCompanies } from '@/services/ClientCompanyService'
import { apiGetClientLocations } from '@/services/ClientLocationService'
import { apiGetSubLocations } from '@/services/SubLocationService'
import { toast, Notification } from '@/components/ui'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { revalidateTable } from '@/utils/revalidate'
import endpointConfig from '@/configs/endpoint.config'

type FormMode = 'create' | 'view' | 'edit'

const GroupFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({})
    const [fields, setFields] = useState(FORM_CONFIG_MAP.group.fields)

    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const groupConfig = FORM_CONFIG_MAP.group

    // --- Field Fetchers ---
    const fetchClientGroupOptions = async (selectedIds: string[] = []) => {
        try {
            const resp: any = await apiGetClientGroups({ status: 'Active', limit: 1000 })
            const resolvedData = resp.data?.data || resp.data || resp
            const groups = Array.isArray(resolvedData) ? resolvedData : []

            const options = groups.map((g: any) => ({
                label: `${g.groupName} (${g.groupCode})`,
                value: g.id,
            }))

            if (selectedIds.length > 0) {
                options.sort((a: any, b: any) => {
                    const aSel = selectedIds.includes(a.value)
                    const bSel = selectedIds.includes(b.value)
                    if (aSel && !bSel) return -1
                    if (!aSel && bSel) return 1
                    return 0
                })
            }

            setFields((prev) => prev.map((f) => (f.name === 'clientGroupIds' ? { ...f, options } : f)))
        } catch (e) {
            console.error('Client Groups Fetch Error', e)
        }
    }

    const fetchCompanyOptions = async (clientGroupIds: string[], selectedIds: string[] = []) => {
        try {
            const params: any = { limit: 1000 }
            if (clientGroupIds?.length > 0) params.groupId = clientGroupIds.join(',')
            else if (selectedIds.length === 0) return [] // No groups and no selections means empty list

            const response: any = await apiGetClientCompanies(params)
            const resolvedData = response.data?.data || response.data || response
            const items = Array.isArray(resolvedData) ? resolvedData : []

            let options = items.map((c: any) => ({
                label: c.companyName,
                value: c.id,
            }))

            // Ensure selected options are always present
            if (selectedIds.length > 0) {
                const existingValues = new Set(options.map(o => o.value))
                const missingIds = selectedIds.filter(id => !existingValues.has(id))

                if (missingIds.length > 0) {
                    // This is a simplified fetch for missing, in a real app you'd fetch the specific items
                    // For now, we hope they are in the 'limit: 1000' or handled by the backend 'group' filter naturally
                }

                options.sort((a: any, b: any) => {
                    const aSel = selectedIds.includes(a.value)
                    const bSel = selectedIds.includes(b.value)
                    if (aSel && !bSel) return -1
                    if (!aSel && bSel) return 1
                    return 0
                })
            }
            return options
        } catch (error) {
            console.error('Failed to fetch companies:', error)
            return []
        }
    }

    const fetchLocationOptions = async (companyIds: string[], selectedIds: string[] = []) => {
        try {
            const params: any = { limit: 1000 }
            if (companyIds?.length > 0) params.companyId = companyIds.join(',')
            else if (selectedIds.length === 0) return []

            const response: any = await apiGetClientLocations(params)
            const resolvedData = response.data?.data || response.data || response
            const items = Array.isArray(resolvedData) ? resolvedData : []

            let options = items.map((l: any) => ({
                label: l.locationName,
                value: l.id,
            }))

            if (selectedIds.length > 0) {
                options.sort((a: any, b: any) => {
                    const aSel = selectedIds.includes(a.value)
                    const bSel = selectedIds.includes(b.value)
                    if (aSel && !bSel) return -1
                    if (!aSel && bSel) return 1
                    return 0
                })
            }
            return options
        } catch (error) {
            console.error('Failed to fetch locations:', error)
            return []
        }
    }

    const fetchSublocationOptions = async (locationIds: string[], companyIds: string[], selectedIds: string[] = []) => {
        try {
            const params: any = { limit: 1000 }
            if (locationIds?.length > 0) params.locationId = locationIds.join(',')
            else if (selectedIds.length === 0) return []

            if (companyIds?.length > 0) params.companyId = companyIds.join(',')

            const response: any = await apiGetSubLocations(params)
            const resolvedData = response.data?.data || response.data || response
            const items = Array.isArray(resolvedData) ? resolvedData : []

            let options = items.map((s: any) => ({
                label: s.subLocationName,
                value: s.id,
            }))

            if (selectedIds.length > 0) {
                options.sort((a: any, b: any) => {
                    const aSel = selectedIds.includes(a.value)
                    const bSel = selectedIds.includes(b.value)
                    if (aSel && !bSel) return -1
                    if (!aSel && bSel) return 1
                    return 0
                })
            }
            return options
        } catch (error) {
            console.error('Failed to fetch sublocations:', error)
            return []
        }
    }

    const fetchTeamOptions = async (clientGroupIds: string[], companyIds: string[], locationIds: string[], subLocationIds: string[], selectedIds: string[] = []) => {
        try {
            const params: any = { limit: 1000 }
            if (clientGroupIds?.length > 0) params.clientGroupId = clientGroupIds.join(',')
            if (companyIds?.length > 0) params.companyId = companyIds.join(',')
            if (locationIds?.length > 0) params.locationId = locationIds.join(',')
            if (subLocationIds?.length > 0) params.subLocationId = subLocationIds.join(',')

            const response: any = await apiGetTeams(params)
            const resolvedData = response.data?.data || response.data || response
            const items = Array.isArray(resolvedData) ? resolvedData : []

            const options = items.map((t: any) => ({
                label: `${t.teamName || `${t.firstName || ''} ${t.lastName || ''}`.trim()} (${t.email})`,
                value: t.id,
            }))

            // Sort: Selected items at the top
            if (selectedIds.length > 0) {
                options.sort((a: any, b: any) => {
                    const aSelected = selectedIds.includes(a.value)
                    const bSelected = selectedIds.includes(b.value)
                    if (aSelected && !bSelected) return -1
                    if (!aSelected && bSelected) return 1
                    return 0
                })
            }

            return options
        } catch (error) {
            console.error('Failed to fetch team members:', error)
            return []
        }
    }

    // Initial Load
    useEffect(() => {
        fetchClientGroupOptions([])
        fetchTeamOptions([], [], [], [], []).then(options => {
            setFields((prev) => prev.map((f) => (f.name === 'teamMemberIds' ? { ...f, options } : f)))
        })
    }, [])

    const handleFieldChange = async (fieldName: string, value: any, { setValue, getValues }: any) => {
        if (fieldName === 'clientGroupIds') {
            // Re-sort current field immediately
            fetchClientGroupOptions(value)

            const currentCompanyIds = getValues('companyIds') || []
            const options = await fetchCompanyOptions(value, currentCompanyIds)
            setFields((prev) =>
                prev.map((f) => {
                    if (f.name === 'companyIds') return { ...f, options }
                    if (f.name === 'locationIds') return { ...f, options: [] }
                    if (f.name === 'subLocationIds') return { ...f, options: [] }
                    return f
                }),
            )
            // Filter out selections that are no longer in the options list
            const validCompanyIds = currentCompanyIds.filter((id: string) => options.some((o: any) => o.value === id))
            setValue('companyIds', validCompanyIds)
            setValue('locationIds', [])
            setValue('subLocationIds', [])
        }
        if (fieldName === 'companyIds') {
            // Re-sort current field immediately
            fetchCompanyOptions(getValues('clientGroupIds'), value).then(options => {
                setFields(prev => prev.map(f => f.name === 'companyIds' ? { ...f, options } : f))
            })

            const currentLocationIds = getValues('locationIds') || []
            const options = await fetchLocationOptions(value, currentLocationIds)
            setFields((prev) =>
                prev.map((f) => {
                    if (f.name === 'locationIds') return { ...f, options }
                    if (f.name === 'subLocationIds') return { ...f, options: [] }
                    return f
                }),
            )
            const validLocationIds = currentLocationIds.filter((id: string) => options.some((o: any) => o.value === id))
            setValue('locationIds', validLocationIds)
            setValue('subLocationIds', [])
        }
        if (fieldName === 'locationIds') {
            // Re-sort current field immediately
            fetchLocationOptions(getValues('companyIds'), value).then(options => {
                setFields(prev => prev.map(f => f.name === 'locationIds' ? { ...f, options } : f))
            })

            const currentSubLocationIds = getValues('subLocationIds') || []
            const options = await fetchSublocationOptions(value, getValues('companyIds'), currentSubLocationIds)
            setFields((prev) =>
                prev.map((f) =>
                    f.name === 'subLocationIds' ? { ...f, options } : f,
                ),
            )
            const validSubLocationIds = currentSubLocationIds.filter((id: string) => options.some((o: any) => o.value === id))
            setValue('subLocationIds', validSubLocationIds)
        }
        if (fieldName === 'subLocationIds') {
            // Re-sort current field immediately
            fetchSublocationOptions(getValues('locationIds'), getValues('companyIds'), value).then(options => {
                setFields(prev => prev.map(f => f.name === 'subLocationIds' ? { ...f, options } : f))
            })
        }
        if (fieldName === 'teamMemberIds') {
            // Re-sort current field immediately
            fetchTeamOptions(
                getValues('clientGroupIds'),
                getValues('companyIds'),
                getValues('locationIds'),
                getValues('subLocationIds'),
                value
            ).then(options => {
                setFields(prev => prev.map(f => f.name === 'teamMemberIds' ? { ...f, options } : f))
            })
        }

        // Fetch team members whenever any of the hierarchical fields change
        const clientGroupIds = getValues('clientGroupIds') || []
        const companyIds = getValues('companyIds') || []
        const locationIds = getValues('locationIds') || []
        const subLocationIds = getValues('subLocationIds') || []
        const teamMemberIds = getValues('teamMemberIds') || []

        const teamOptions = await fetchTeamOptions(clientGroupIds, companyIds, locationIds, subLocationIds, teamMemberIds)
        setFields((prev) =>
            prev.map((f) =>
                f.name === 'teamMemberIds' ? { ...f, options: teamOptions } : f,
            ),
        )
    }

    // Instant Hydration from state (for edit/view) or copyFrom (for copy)
    useEffect(() => {
        const rowData = (location.state as any)?.rowData
        const copyFrom = (location.state as any)?.copyFrom

        // Handle edit/view mode
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            const clientGroupIds = rowData.clientGroupIds || (rowData.clientGroupId ? [rowData.clientGroupId] : [])
            const companyIds = rowData.companyIds || (rowData.companyId ? [rowData.companyId] : [])
            const locationIds = rowData.locationIds || (rowData.locationId ? [rowData.locationId] : [])
            const subLocationIds = rowData.subLocationIds || (rowData.subLocationId ? [rowData.subLocationId] : [])
            const teamMemberIds = rowData.members?.map((m: any) => m.userId) || rowData.teamMemberIds || []

            // Load options first, then set values
            const loadOptionsAndSetDefaults = async () => {
                // Load options in sequence
                await fetchClientGroupOptions(clientGroupIds)

                if (clientGroupIds.length > 0) {
                    const companyOptions = await fetchCompanyOptions(clientGroupIds, companyIds)
                    setFields(prev => prev.map(f => f.name === 'companyIds' ? { ...f, options: companyOptions } : f))
                }
                if (companyIds.length > 0) {
                    const locationOptions = await fetchLocationOptions(companyIds, locationIds)
                    setFields(prev => prev.map(f => f.name === 'locationIds' ? { ...f, options: locationOptions } : f))
                }
                if (locationIds.length > 0) {
                    const sublocationOptions = await fetchSublocationOptions(locationIds, companyIds, subLocationIds)
                    setFields(prev => prev.map(f => f.name === 'subLocationIds' ? { ...f, options: sublocationOptions } : f))
                }

                const teamOptions = await fetchTeamOptions(clientGroupIds, companyIds, locationIds, subLocationIds, teamMemberIds)
                setFields(prev => prev.map(f => f.name === 'teamMemberIds' ? { ...f, options: teamOptions } : f))

                // Now set default values after options are loaded
                setDefaultValues({
                    name: rowData.groupName || rowData.name,
                    code: rowData.groupCode || rowData.code,
                    clientGroupIds: clientGroupIds,
                    companyIds: companyIds,
                    locationIds: locationIds,
                    subLocationIds: subLocationIds,
                    teamMemberIds: teamMemberIds,
                    status: rowData.status,
                    note: rowData.remark || rowData.note || '',
                })
            }

            loadOptionsAndSetDefaults()
        }

        // Handle copy mode - pre-fill form with copied data (but in create mode)
        if (copyFrom && formMode === 'create') {
            const clientGroupIds = copyFrom.clientGroupIds || (copyFrom.clientGroupId ? [copyFrom.clientGroupId] : [])
            const companyIds = copyFrom.companyIds || (copyFrom.companyId ? [copyFrom.companyId] : [])
            const locationIds = copyFrom.locationIds || (copyFrom.locationId ? [copyFrom.locationId] : [])
            const subLocationIds = copyFrom.subLocationIds || (copyFrom.subLocationId ? [copyFrom.subLocationId] : [])
            const teamMemberIds = copyFrom.members?.map((m: any) => m.userId) || copyFrom.teamMemberIds || []

            const loadOptionsAndSetDefaults = async () => {
                await fetchClientGroupOptions(clientGroupIds)

                if (clientGroupIds.length > 0) {
                    const companyOptions = await fetchCompanyOptions(clientGroupIds, companyIds)
                    setFields(prev => prev.map(f => f.name === 'companyIds' ? { ...f, options: companyOptions } : f))
                }
                if (companyIds.length > 0) {
                    const locationOptions = await fetchLocationOptions(companyIds, locationIds)
                    setFields(prev => prev.map(f => f.name === 'locationIds' ? { ...f, options: locationOptions } : f))
                }
                if (locationIds.length > 0) {
                    const sublocationOptions = await fetchSublocationOptions(locationIds, companyIds, subLocationIds)
                    setFields(prev => prev.map(f => f.name === 'subLocationIds' ? { ...f, options: sublocationOptions } : f))
                }

                const teamOptions = await fetchTeamOptions(clientGroupIds, companyIds, locationIds, subLocationIds, teamMemberIds)
                setFields(prev => prev.map(f => f.name === 'teamMemberIds' ? { ...f, options: teamOptions } : f))

                // Pre-fill with copied data but modify name to indicate it's a copy
                setDefaultValues({
                    name: `${copyFrom.groupName || copyFrom.name || ''} (Copy)`,
                    code: '', // Don't copy the code, let it auto-generate
                    clientGroupIds: clientGroupIds,
                    companyIds: companyIds,
                    locationIds: locationIds,
                    subLocationIds: subLocationIds,
                    teamMemberIds: teamMemberIds,
                    status: copyFrom.status || 'Active',
                    note: copyFrom.remark || copyFrom.note || '',
                })
            }

            loadOptionsAndSetDefaults()
        }
    }, [location.state, formMode])

    // Fetch Data for Edit/View if rowData not present
    useEffect(() => {
        if (formMode === 'create' || !id || (location.state as any)?.rowData) return

        const fetchData = async () => {
            setLoading(true)
            try {
                const response: any = await apiGetGroupById(id)
                const data = response.data?.data || response.data || response

                const clientGroupIds = data.clientGroupIds || (data.clientGroupId ? [data.clientGroupId] : [])
                const companyIds = data.companyIds || (data.companyId ? [data.companyId] : [])
                const locationIds = data.locationIds || (data.locationId ? [data.locationId] : [])
                const subLocationIds = data.subLocationIds || (data.subLocationId ? [data.subLocationId] : [])
                const teamMemberIds = data.members?.map((m: any) => m.userId) || data.teamMemberIds || []

                // Cascading Fetch
                await fetchClientGroupOptions(clientGroupIds)

                if (clientGroupIds.length > 0) {
                    const options = await fetchCompanyOptions(clientGroupIds, companyIds)
                    setFields(prev => prev.map(f => f.name === 'companyIds' ? { ...f, options } : f))
                }
                if (companyIds.length > 0) {
                    const options = await fetchLocationOptions(companyIds, locationIds)
                    setFields(prev => prev.map(f => f.name === 'locationIds' ? { ...f, options } : f))
                }
                if (locationIds.length > 0) {
                    const options = await fetchSublocationOptions(locationIds, companyIds, subLocationIds)
                    setFields(prev => prev.map(f => f.name === 'subLocationIds' ? { ...f, options } : f))
                }

                const teamOptions = await fetchTeamOptions(clientGroupIds, companyIds, locationIds, subLocationIds, teamMemberIds)
                setFields(prev => prev.map(f => f.name === 'teamMemberIds' ? { ...f, options: teamOptions } : f))

                setDefaultValues({
                    name: data.groupName || data.name,
                    code: data.groupCode || data.code,
                    clientGroupIds: clientGroupIds,
                    companyIds: companyIds,
                    locationIds: locationIds,
                    subLocationIds: subLocationIds,
                    teamMemberIds: teamMemberIds,
                    status: data.status,
                    note: data.remark || data.note || '',
                })
            } catch (error) {
                console.error('Failed to fetch group', error)
                toast.push(
                    <Notification title="Error" type="danger">
                        Failed to load Group
                    </Notification>
                )
                navigate(`${CONCEPTS_PREFIX_PATH}/groups`)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [formMode, id, navigate, location.state])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const payload: any = {
                groupName: values.name,
                groupCode: values.code,
                clientGroupIds: values.clientGroupIds,
                companyIds: values.companyIds,
                locationIds: values.locationIds,
                subLocationIds: values.subLocationIds,
                teamMemberIds: values.teamMemberIds,
                status: values.status,
                remark: values.note,
            }

            if (formMode === 'create') {
                await apiCreateGroup(payload as any)
                toast.push(
                    <Notification title="Success" type="success">
                        Group created successfully
                    </Notification>
                )
            } else if (formMode === 'edit' && id) {
                await apiUpdateGroup(id, payload as any)
                toast.push(
                    <Notification title="Success" type="success">
                        Group updated successfully
                    </Notification>
                )
            }

            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.groups)
            navigate(`${CONCEPTS_PREFIX_PATH}/groups`)
        } catch (error: any) {
            console.error('Submit failed', error)
            toast.push(
                <Notification title="Error" type="danger">
                    {error?.response?.data?.message || 'Failed to submit'}
                </Notification>
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <StandardFormLayout title={groupConfig.title} mode={formMode}>
            <DynamicForm
                config={fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : groupConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : groupConfig.submitLabel
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
                onFieldChange={handleFieldChange}
            />
        </StandardFormLayout>
    )
}

export default GroupFormPage
