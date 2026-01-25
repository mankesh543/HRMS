import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetGroupById,
    apiCreateGroup,
    apiUpdateGroup,
} from '@/services/GroupService'
import { apiGetActiveClientGroups } from '@/services/ClientGroupService'
import { apiGetClientCompanies } from '@/services/ClientCompanyService'
import { apiGetClientLocations } from '@/services/ClientLocationService'
import { apiGetSubLocations } from '@/services/SubLocationService'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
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
    const fetchGroups = async () => {
        try {
            const resp: any = await apiGetActiveClientGroups()
            const data = resp.data?.data || resp.data || resp
            const groups = Array.isArray(data) ? data : (data?.data && Array.isArray(data.data) ? data.data : [])
            const options = groups.map((g: any) => ({
                label: `${g.groupName} (${g.groupCode})`,
                value: g.id,
            }))
            setFields((prev) => prev.map((f) => (f.name === 'clientGroup' ? { ...f, options } : f)))
        } catch (e) {
            console.error('Groups Fetch Error', e)
        }
    }

    const fetchCompanies = async (groupId: string) => {
        try {
            const resp: any = await apiGetClientCompanies({ groupId, status: 'Active', limit: 1000 })
            const data = resp.data?.data || resp.data || resp
            const companies = Array.isArray(data) ? data : (data?.data && Array.isArray(data.data) ? data.data : [])
            const options = companies.map((c: any) => ({
                label: `${c.companyName} (${c.companyCode})`,
                value: c.id,
            }))
            setFields((prev) => prev.map((f) => (f.name === 'company' ? { ...f, options } : f)))
        } catch (e) {
            console.error('Companies Fetch Error', e)
        }
    }

    const fetchLocations = async (companyId: string) => {
        try {
            const resp: any = await apiGetClientLocations({ companyId, status: 'Active', limit: 1000 })
            const data = resp.data?.data || resp.data || resp
            const locations = Array.isArray(data) ? data : (data?.data && Array.isArray(data.data) ? data.data : [])
            const options = locations.map((l: any) => ({
                label: `${l.locationName} (${l.locationCode})`,
                value: l.id,
            }))
            setFields((prev) => prev.map((f) => (f.name === 'location' ? { ...f, options } : f)))
        } catch (e) {
            console.error('Locations Fetch Error', e)
        }
    }

    const fetchSubLocations = async (locationId: string, companyId?: string) => {
        try {
            const resp: any = await apiGetSubLocations({ locationId, companyId, status: 'Active', limit: 1000 })
            const data = resp.data?.data || resp.data || resp
            const sublocations = Array.isArray(data) ? data : (data?.data && Array.isArray(data.data) ? data.data : [])
            const options = sublocations.map((s: any) => ({
                label: `${s.subLocationName} (${s.subLocationCode})`,
                value: s.id,
            }))
            setFields((prev) => prev.map((f) => (f.name === 'sublocation' ? { ...f, options } : f)))
        } catch (e) {
            console.error('SubLocations Fetch Error', e)
        }
    }

    // Initial Load
    useEffect(() => {
        fetchGroups()
    }, [])

    const handleFieldChange = (fieldName: string, value: any, { setValue, getValues }: any) => {
        if (fieldName === 'clientGroup') {
            setValue('company', '')
            setValue('location', '')
            setValue('sublocation', '')
            setFields((prev) =>
                prev.map((f) =>
                    ['company', 'location', 'sublocation'].includes(f.name)
                        ? { ...f, options: [] }
                        : f
                )
            )
            if (value) fetchCompanies(value)
        }

        if (fieldName === 'company') {
            setValue('location', '')
            setValue('sublocation', '')
            setFields((prev) =>
                prev.map((f) =>
                    ['location', 'sublocation'].includes(f.name) ? { ...f, options: [] } : f
                )
            )
            if (value) fetchLocations(value)
        }

        if (fieldName === 'location') {
            setValue('sublocation', '')
            setFields((prev) =>
                prev.map((f) => (f.name === 'sublocation' ? { ...f, options: [] } : f))
            )
            if (value) {
                const currentCompanyId = getValues('company')
                fetchSubLocations(value, currentCompanyId)
            }
        }
    }

    // Instant Hydration
    useEffect(() => {
        const rowData = (location.state as any)?.rowData
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            console.log('[INSTANT_LOAD] Group - Hydrating from state:', rowData)
            setDefaultValues({
                name: rowData.groupName || rowData.name,
                code: rowData.groupCode || rowData.code,
                clientGroup: rowData.clientGroupId || rowData.clientGroup,
                company: rowData.companyId || rowData.company,
                location: rowData.locationId || rowData.location,
                sublocation: rowData.subLocationId || rowData.sublocation,
                status: rowData.status,
                note: rowData.remark || rowData.note || '',
            })

            // Load options in background
            if (rowData.clientGroupId || rowData.clientGroup) fetchCompanies(rowData.clientGroupId || rowData.clientGroup)
            if (rowData.companyId || rowData.company) fetchLocations(rowData.companyId || rowData.company)
            if (rowData.locationId || rowData.location) fetchSubLocations(rowData.locationId || rowData.location)
        }
    }, [location.state, formMode])

    // Fetch Data for Edit/View
    useEffect(() => {
        if (formMode === 'create' || !id) return

        // Skip fetch if we already have data
        if ((location.state as any)?.rowData) return

        const fetchData = async () => {
            setLoading(true)
            try {
                const response: any = await apiGetGroupById(id)
                const data = response.data || response

                // Cascading Fetch
                if (data.clientGroupId) await fetchCompanies(data.clientGroupId)
                if (data.companyId) await fetchLocations(data.companyId)
                if (data.locationId) await fetchSubLocations(data.locationId)

                setDefaultValues({
                    name: data.groupName,
                    code: data.groupCode,
                    clientGroup: data.clientGroupId,
                    company: data.companyId,
                    location: data.locationId,
                    sublocation: data.subLocationId,
                    status: data.status,
                    note: data.remark || '',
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

    // Handle Copy Mode
    useEffect(() => {
        if (formMode !== 'create') return
        const state = location.state as any
        const copyFrom = state?.copyFrom
        if (!copyFrom) return

        const loadCopyData = async () => {
            if (copyFrom.clientGroupId) await fetchCompanies(copyFrom.clientGroupId)
            if (copyFrom.companyId) await fetchLocations(copyFrom.companyId)
            if (copyFrom.locationId) await fetchSubLocations(copyFrom.locationId)

            setDefaultValues({
                name: copyFrom.groupName,
                code: copyFrom.groupCode,
                clientGroup: copyFrom.clientGroupId,
                company: copyFrom.companyId,
                location: copyFrom.locationId,
                sublocation: copyFrom.subLocationId,
                status: copyFrom.status,
                note: copyFrom.remark || '',
            })
        }
        loadCopyData()
    }, [formMode, location.state])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const payload = {
                groupName: values.name,
                groupCode: values.code,
                clientGroupId: values.clientGroup,
                companyId: values.company || undefined,
                locationId: values.location || undefined,
                subLocationId: values.sublocation || undefined,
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
            // Trigger table refresh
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
