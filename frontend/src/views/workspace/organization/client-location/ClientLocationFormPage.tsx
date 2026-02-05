import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetClientLocationById,
    apiCreateClientLocation,
    apiUpdateClientLocation,
} from '@/services/ClientLocationService'
import { apiGetActiveClientGroups } from '@/services/ClientGroupService'
import { apiGetClientCompanies, apiGetActiveClientCompanies } from '@/services/ClientCompanyService'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { revalidateTable } from '@/utils/revalidate'
import endpointConfig from '@/configs/endpoint.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientLocationFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const locationRoute = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({})
    const [fields, setFields] = useState(FORM_CONFIG_MAP.clientLocation.fields)

    // Accurate mode detection
    const formMode: FormMode = locationRoute.pathname.includes('/edit/')
        ? 'edit'
        : locationRoute.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const clientLocationConfig = FORM_CONFIG_MAP.clientLocation

    const pageTitle = formMode === 'view'
        ? 'View Location Details'
        : formMode === 'edit'
            ? 'Edit Client Location'
            : 'Create Client Location'

    // Fetches and updates group options
    const fetchGroups = async () => {
        try {
            const response: any = await apiGetActiveClientGroups()
            const data = response.data?.data || response.data || response
            const groups = Array.isArray(data) ? data : []

            const options = groups.map((g: any) => ({
                label: `${g.groupName} (${g.groupCode})`,
                value: g.id,
            }))
            setFields((prev) => prev.map((f) => (f.name === 'group' ? { ...f, options } : f)))
        } catch (error) {
            console.error('Failed to fetch groups', error)
        }
    }

    // Fetches and updates company options (filtered by groupId)
    const fetchCompanies = async (groupId?: string) => {
        try {
            if (!groupId) {
                setFields((prev) => prev.map((f) => (f.name === 'company' ? { ...f, options: [] } : f)))
                return
            }

            const response: any = await apiGetClientCompanies({ status: 'Active', groupId, limit: 1000 })
            const data = response.data?.data || response.data || response
            const companies = Array.isArray(data) ? data : []

            const options = companies.map((c: any) => ({
                label: `${c.companyName} (${c.companyCode})`,
                value: c.id,
            }))
            setFields((prev) => prev.map((f) => (f.name === 'company' ? { ...f, options } : f)))
        } catch (error) {
            console.error('Failed to fetch companies', error)
        }
    }

    // Initial Fetch (Groups)
    useEffect(() => {
        fetchGroups()
    }, [])

    const handleFieldChange = (fieldName: string, value: any, { setValue }: any) => {
        if (fieldName === 'group') {
            // Reset company and fetch new ones
            setValue('company', '')
            fetchCompanies(value)
        }
    }

    // Instant Hydration
    useEffect(() => {
        const rowData = (locationRoute.state as any)?.rowData
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            console.log('[HYDRATION] Client Location - Data found in state:', rowData)

            // Load dropdown options first, then set values
            const loadOptionsAndSetDefaults = async () => {
                // Extract groupId and companyId with fallback paths
                const groupId = rowData.company?.groupId ||
                    rowData.clientGroupId ||
                    rowData.groupId ||
                    rowData.clientGroup?.id ||
                    rowData.group?.id

                const companyId = rowData.companyId ||
                    (typeof rowData.company === 'object' ? rowData.company?.id : rowData.company)

                // If we have group ID, fetch companies for it
                if (groupId) {
                    await fetchCompanies(groupId)
                }

                setDefaultValues({
                    group: groupId || '',
                    company: companyId || '',
                    name: rowData.locationName || rowData.name || '',
                    code: rowData.locationCode || rowData.code || '',
                    address: rowData.address || '',
                    status: rowData.status || 'Active',
                    note: rowData.remark || rowData.note || '',
                })
            }

            loadOptionsAndSetDefaults()
        }
    }, [locationRoute.state, formMode])

    // Fetch Data for Edit/View & Pre-load Options
    useEffect(() => {
        if (formMode === 'create' || !id) return

        // Skip fetch if we already have data from state
        if ((locationRoute.state as any)?.rowData) return

        const fetchData = async () => {
            setLoading(true)
            try {
                const response: any = await apiGetClientLocationById(id)
                const data = response.data?.data || response.data || response
                console.log('[FETCH] Client Location - Loaded from API:', data)

                // Extract groupId and companyId from nested structure
                const groupId = data.company?.groupId || data.clientGroupId || data.groupId || data.clientGroup?.id
                const companyId = data.companyId || (typeof data.company === 'object' ? data.company?.id : data.company)

                if (groupId) {
                    await fetchCompanies(groupId)
                }

                setDefaultValues({
                    group: groupId || '',
                    company: companyId || '',
                    name: data.locationName || data.name || '',
                    code: data.locationCode || data.code || '',
                    address: data.address || '',
                    status: data.status || 'Active',
                    note: data.remark || data.note || '',
                })
            } catch (error) {
                console.error('Failed to fetch client location', error)
                toast.push(
                    <Notification title="Error" type="danger">
                        Failed to load Location details
                    </Notification>
                )
                navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-location`)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [formMode, id, navigate, locationRoute.state])

    // Handle Copy Mode
    useEffect(() => {
        if (formMode !== 'create') return
        const copyFrom = (locationRoute.state as any)?.copyFrom
        if (!copyFrom) return

        const loadCopyOptions = async () => {
            const groupId = copyFrom.clientGroupId || copyFrom.groupId || copyFrom.company?.groupId || copyFrom.clientGroup?.id
            const companyId = copyFrom.companyId || (typeof copyFrom.company === 'object' ? copyFrom.company?.id : copyFrom.company)

            if (groupId) {
                await fetchCompanies(groupId)
            }

            setDefaultValues({
                group: groupId || '',
                company: companyId || '',
                name: copyFrom.locationName || copyFrom.name || '',
                code: copyFrom.locationCode || copyFrom.code || '',
                address: copyFrom.address || '',
                status: copyFrom.status || 'Active',
                note: copyFrom.remark || copyFrom.note || '',
            })
        }
        loadCopyOptions()
    }, [formMode, locationRoute.state])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {            // Validation: Company is required for Location
            if (!values.company) {
                toast.push(
                    <Notification title="Validation Error" type="danger" variant="centered">
                        Company Name is required
                    </Notification>,
                    { placement: 'middle-center' }
                )
                setLoading(false)
                return
            }
            const payload = {
                locationName: values.name,
                locationCode: values.code,
                clientGroupId: values.group,
                companyId: values.company || null,
                address: values.address,
                status: values.status,
                remark: values.note,
            }

            if (formMode === 'create') {
                await apiCreateClientLocation(payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Client Location created successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            } else if (formMode === 'edit' && id) {
                await apiUpdateClientLocation(id, payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Client Location updated successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            }
            // Trigger table refresh
            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.clientLocations)

            navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-location`)
        } catch (error: any) {
            console.error('Submit failed', error)
            toast.push(
                <Notification title="Error" type="danger" variant="centered">
                    {error?.response?.data?.message || 'Failed to submit'}
                </Notification>,
                { placement: 'middle-center' }
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <StandardFormLayout title={pageTitle} mode={formMode}>
            <DynamicForm
                config={fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : clientLocationConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : clientLocationConfig.submitLabel
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
                onFieldChange={handleFieldChange}
            />
        </StandardFormLayout>
    )
}

export default ClientLocationFormPage
