import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetIpAddressById,
    apiCreateIpAddress,
    apiUpdateIpAddress,
} from '@/services/IpAddressService'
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

const IpAddressFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, any>>({})
    const [fields, setFields] = useState(FORM_CONFIG_MAP.ipAddress.fields)

    // Detect mode from URL
    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const ipAddressConfig = FORM_CONFIG_MAP.ipAddress

    const pageTitle = formMode === 'view'
        ? 'View IP Address Details'
        : formMode === 'edit'
            ? 'Edit IP Address'
            : 'Create IP Address'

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

    // Instant Hydration from Navigation State
    useEffect(() => {
        const rowData = (location.state as any)?.rowData
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            console.log('[HYDRATION] IP Address - Data found in state:', rowData)

            const loadOptionsAndSetDefaults = async () => {
                const clientGroupId = rowData.clientGroupId ||
                    rowData.clientGroup?.id ||
                    rowData.group?.id ||
                    rowData.company?.group?.id ||
                    rowData.location?.company?.group?.id ||
                    (typeof rowData.clientGroup === 'string' ? rowData.clientGroup : undefined)

                const companyId = rowData.companyId ||
                    rowData.company?.id ||
                    rowData.location?.company?.id ||
                    (typeof rowData.company === 'string' ? rowData.company : undefined)

                const locationId = rowData.locationId ||
                    rowData.location?.id ||
                    (typeof rowData.location === 'string' ? rowData.location : undefined)

                const subLocationId = rowData.subLocationId ||
                    rowData.subLocation?.id ||
                    (typeof rowData.sublocation === 'string' ? rowData.sublocation : undefined)

                // Pre-load cascading dropdowns in sequence
                if (clientGroupId) await fetchCompanies(clientGroupId)
                if (companyId) await fetchLocations(companyId)
                if (locationId) await fetchSubLocations(locationId, companyId)

                setDefaultValues({
                    ip: rowData.ipAddress || rowData.ip || '',
                    name: rowData.ipAddressName || rowData.name || '',
                    clientGroup: clientGroupId || '',
                    company: companyId || '',
                    location: locationId || '',
                    sublocation: subLocationId || '',
                    status: rowData.status || 'Active',
                    note: rowData.remark || rowData.note || '',
                })
            }
            loadOptionsAndSetDefaults()
        }
    }, [location.state, formMode])

    // Fetch Data for Edit/View (API Fallback)
    useEffect(() => {
        if (formMode === 'create' || !id) return
        if ((location.state as any)?.rowData) return

        const fetchData = async () => {
            setLoading(true)
            try {
                const response: any = await apiGetIpAddressById(id)
                const data = response.data?.data || response.data || response
                console.log('[FETCH] IP Address - Loaded from API:', data)

                // Hierarchical IDs
                const clientGroupId = data.clientGroupId || data.clientGroup?.id || data.company?.group?.id
                const companyId = data.companyId || data.company?.id || data.location?.company?.id
                const locationId = data.locationId || data.location?.id
                const subLocationId = data.subLocationId || data.subLocation?.id

                // Cascading Fetch
                if (clientGroupId) await fetchCompanies(clientGroupId)
                if (companyId) await fetchLocations(companyId)
                if (locationId) await fetchSubLocations(locationId, companyId)

                setDefaultValues({
                    ip: data.ipAddress || data.ip || '',
                    name: data.ipAddressName || data.name || '',
                    clientGroup: clientGroupId || '',
                    company: companyId || '',
                    location: locationId || '',
                    sublocation: subLocationId || '',
                    status: data.status || 'Active',
                    note: data.remark || data.note || '',
                })
            } catch (error) {
                console.error('Failed to fetch ip address', error)
                toast.push(
                    <Notification title="Error" type="danger">
                        Failed to load IP Address
                    </Notification>
                )
                navigate(`${WORKSPACE_PREFIX_PATH}/ip-addresses`)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [formMode, id, navigate, location.state])


    // Handle Copy Mode
    useEffect(() => {
        if (formMode !== 'create') return
        const copyFrom = (location.state as any)?.copyFrom
        if (!copyFrom) return

        const loadCopyData = async () => {
            const clientGroupId = copyFrom.clientGroupId || copyFrom.clientGroup?.id || (typeof copyFrom.clientGroup === 'string' ? copyFrom.clientGroup : undefined)
            const companyId = copyFrom.companyId || copyFrom.company?.id || (typeof copyFrom.company === 'string' ? copyFrom.company : undefined)
            const locationId = copyFrom.locationId || copyFrom.location?.id || (typeof copyFrom.location === 'string' ? copyFrom.location : undefined)
            const subLocationId = copyFrom.subLocationId || copyFrom.subLocation?.id || (typeof copyFrom.sublocation === 'string' ? copyFrom.sublocation : undefined)

            if (clientGroupId) await fetchCompanies(clientGroupId)
            if (companyId) await fetchLocations(companyId)
            if (locationId) await fetchSubLocations(locationId, companyId)

            setDefaultValues({
                ip: copyFrom.ipAddress || copyFrom.ip,
                name: copyFrom.ipAddressName || copyFrom.name,
                clientGroup: clientGroupId,
                company: companyId,
                location: locationId,
                sublocation: subLocationId,
                status: copyFrom.status || 'Active',
                note: copyFrom.remark || copyFrom.note || '',
            })
        }
        loadCopyData()
    }, [formMode, location.state])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const payload = {
                ipAddress: values.ip,
                ipAddressName: values.name,
                clientGroupId: values.clientGroup,
                companyId: values.company || undefined,
                locationId: values.location || undefined,
                subLocationId: values.sublocation || undefined,
                status: values.status,
                remark: values.note,
            }

            if (formMode === 'create') {
                await apiCreateIpAddress(payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        IP Address created successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            } else if (formMode === 'edit' && id) {
                await apiUpdateIpAddress(id, payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        IP Address updated successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            }
            // Trigger table refresh
            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.ipAddresses)

            navigate(`${WORKSPACE_PREFIX_PATH}/ip-addresses`)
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
        <StandardFormLayout title={ipAddressConfig.title} mode={formMode}>
            <DynamicForm
                config={fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : ipAddressConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : ipAddressConfig.submitLabel
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
                onFieldChange={handleFieldChange}
            />
        </StandardFormLayout>
    )
}

export default IpAddressFormPage
