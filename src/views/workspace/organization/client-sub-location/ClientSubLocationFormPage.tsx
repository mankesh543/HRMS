import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetSubLocationById,
    apiCreateSubLocation,
    apiUpdateSubLocation,
} from '@/services/SubLocationService'
import { apiGetActiveClientGroups } from '@/services/ClientGroupService'
import { apiGetClientCompanies } from '@/services/ClientCompanyService'
import { apiGetClientLocations, apiGetActiveClientLocations } from '@/services/ClientLocationService'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { revalidateTable } from '@/utils/revalidate'
import endpointConfig from '@/configs/endpoint.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientSubLocationFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const locationRoute = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({})
    const [fields, setFields] = useState(FORM_CONFIG_MAP.clientSubLocation.fields)

    const formMode: FormMode = locationRoute.pathname.includes('/edit/')
        ? 'edit'
        : locationRoute.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const clientSubLocationConfig = FORM_CONFIG_MAP.clientSubLocation

    const pageTitle = formMode === 'view'
        ? 'View Sub-Location Details'
        : formMode === 'edit'
            ? 'Edit Client Sub-Location'
            : 'Create Client Sub-Location'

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
            const response: any = await apiGetClientLocations({ companyId, status: 'Active', limit: 1000 })
            const data = response.data?.data || response.data || response
            const locations = Array.isArray(data) ? data : (data?.data && Array.isArray(data.data) ? data.data : [])

            const options = locations.map((l: any) => ({
                label: `${l.locationName} (${l.locationCode})`,
                value: l.id,
            }))
            setFields((prev) => prev.map((f) => (f.name === 'location' ? { ...f, options } : f)))
        } catch (error) {
            console.error('Failed to fetch locations', error)
        }
    }

    // Initial Load
    useEffect(() => {
        fetchGroups()
    }, [])

    const handleFieldChange = (fieldName: string, value: any, { setValue }: any) => {
        if (fieldName === 'clientGroup') {
            setValue('company', '')
            setValue('location', '')
            setFields((prev) =>
                prev.map((f) =>
                    ['company', 'location'].includes(f.name) ? { ...f, options: [] } : f
                )
            )
            if (value) fetchCompanies(value)
        }

        if (fieldName === 'company') {
            setValue('location', '')
            setFields((prev) =>
                prev.map((f) => (f.name === 'location' ? { ...f, options: [] } : f))
            )
            if (value) fetchLocations(value)
        }
    }

    // Instant Hydration
    useEffect(() => {
        const rowData = (locationRoute.state as any)?.rowData
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            console.log('[HYDRATION] Client Sub-Location - Data found in state:', rowData)

            // Load dropdown options first, then set values
            const loadOptionsAndSetDefaults = async () => {
                const groupId = rowData.clientGroupId ||
                    rowData.clientGroup?.id ||
                    rowData.location?.company?.group?.id ||
                    rowData.group?.id ||
                    rowData.company?.group?.id

                const companyId = rowData.companyId ||
                    rowData.company?.id ||
                    rowData.location?.company?.id ||
                    (typeof rowData.company === 'object' ? rowData.company?.id : rowData.company)

                const locationId = rowData.locationId ||
                    rowData.location?.id ||
                    (typeof rowData.location === 'object' ? rowData.location?.id : rowData.location)

                // Load options in sequence
                if (groupId) await fetchCompanies(groupId)
                if (companyId) await fetchLocations(companyId)

                // Now set default values after options are loaded
                setDefaultValues({
                    name: rowData.subLocationName || rowData.name || '',
                    code: rowData.subLocationCode || rowData.code || '',
                    clientGroup: groupId || '',
                    company: companyId || '',
                    location: locationId || '',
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
                const response: any = await apiGetSubLocationById(id)
                const data = response.data?.data || response.data || response
                console.log('[FETCH] Client Sub-Location - Loaded from API:', data)

                // Extract group/company/location IDs from nested structure
                const groupId = data.location?.company?.groupId || data.clientGroupId || data.location?.company?.group?.id || data.group?.id
                const companyId = data.location?.companyId || data.companyId || data.location?.company?.id || data.company?.id
                const locationId = data.locationId || data.location?.id

                // Pre-load cascading options
                if (groupId) {
                    await fetchGroups()
                    await fetchCompanies(groupId)
                }
                if (companyId) {
                    await fetchLocations(companyId)
                }

                setDefaultValues({
                    name: data.subLocationName || data.name || '',
                    code: data.subLocationCode || data.code || '',
                    clientGroup: groupId || '',
                    company: companyId || '',
                    location: locationId || '',
                    address: data.address || '',
                    status: data.status || 'Active',
                    note: data.remark || data.note || '',
                })
            } catch (error) {
                console.error('Failed to fetch sub location', error)
                toast.push(
                    <Notification title="Error" type="danger">
                        Failed to load Sub Location details
                    </Notification>
                )
                navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-sub-location`)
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
            const groupId = copyFrom.clientGroupId || copyFrom.clientGroup?.id || copyFrom.location?.company?.group?.id || copyFrom.group?.id
            const companyId = copyFrom.companyId || copyFrom.company?.id || copyFrom.location?.company?.id || (typeof copyFrom.company === 'object' ? copyFrom.company?.id : copyFrom.company)
            const locationId = copyFrom.locationId || copyFrom.location?.id || (typeof copyFrom.location === 'object' ? copyFrom.location?.id : copyFrom.location)

            if (groupId) {
                await fetchGroups()
                await fetchCompanies(groupId)
            }
            if (companyId) {
                await fetchLocations(companyId)
            }

            setDefaultValues({
                name: copyFrom.subLocationName || copyFrom.name || '',
                code: copyFrom.subLocationCode || copyFrom.code || '',
                clientGroup: groupId || '',
                company: companyId || '',
                location: locationId || '',
                address: copyFrom.address || '',
                status: copyFrom.status || 'Active',
                note: copyFrom.remark || copyFrom.note || '',
            })
        }
        loadCopyOptions()
    }, [formMode, locationRoute.state])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            // Validation: Company and Location are required for Sub-Location
            if (!values.company) {
                toast.push(
                    <Notification title="Validation Error" type="danger" variant="centered">
                        Company is required
                    </Notification>,
                    { placement: 'middle-center' }
                )
                setLoading(false)
                return
            }

            if (!values.location) {
                toast.push(
                    <Notification title="Validation Error" type="danger" variant="centered">
                        Location Name is required
                    </Notification>,
                    { placement: 'middle-center' }
                )
                setLoading(false)
                return
            }

            const payload = {
                subLocationName: values.name,
                subLocationCode: values.code,
                clientGroupId: values.clientGroup,
                companyId: values.company,
                locationId: values.location,
                address: values.address,
                status: values.status,
                remark: values.note,
            }

            if (formMode === 'create') {
                await apiCreateSubLocation(payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Client Sub Location created successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            } else if (formMode === 'edit' && id) {
                await apiUpdateSubLocation(id, payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Client Sub Location updated successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            }
            // Trigger table refresh
            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.subLocations)

            navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-sub-location`)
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
                        : clientSubLocationConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : clientSubLocationConfig.submitLabel
                }
                mode={formMode}
                loading={loading}
                onFieldChange={handleFieldChange}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientSubLocationFormPage
