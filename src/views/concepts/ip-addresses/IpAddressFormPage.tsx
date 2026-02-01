import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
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

    // Fetch Data for Edit/View
    useEffect(() => {
        if (formMode === 'create' || !id) return

        const fetchData = async () => {
            // Check if we have row data from navigation state (instant load)
            const state = location.state as any
            const rowData = state?.rowData

            if (rowData) {
                // Load options first, then set values
                const loadOptionsAndSetDefaults = async () => {
                    // Pre-load cascading dropdowns in sequence
                    if (rowData.clientGroupId) await fetchCompanies(rowData.clientGroupId)
                    if (rowData.companyId) await fetchLocations(rowData.companyId)
                    if (rowData.locationId) await fetchSubLocations(rowData.locationId, rowData.companyId)

                    // Instant hydration from table data
                    setDefaultValues({
                        ip: rowData.ipAddress,
                        name: rowData.ipAddressName,
                        clientGroup: rowData.clientGroupId || rowData.clientGroup?.id || (typeof rowData.clientGroup === 'string' ? rowData.clientGroup : undefined) || rowData.clientGroup?.id,
                        company: rowData.companyId || rowData.company?.id || (typeof rowData.company === 'string' ? rowData.company : undefined) || rowData.company?.id,
                        location: rowData.locationId || rowData.location?.id || (typeof rowData.location === 'string' ? rowData.location : undefined) || rowData.location?.id,
                        sublocation: rowData.subLocationId || rowData.subLocation?.id || (typeof rowData.sublocation === 'string' ? rowData.sublocation : undefined) || rowData.sublocation?.id,
                        status: rowData.status,
                        note: rowData.remark || '',
                    })
                }

                loadOptionsAndSetDefaults()
                return // Skip API fetch
            }

            // Fallback: Fetch from API if no state data
            setLoading(true)
            try {
                const response: any = await apiGetIpAddressById(id)
                const data = response.data || response

                // Cascading Fetch
                if (data.clientGroupId) await fetchCompanies(data.clientGroupId)
                if (data.companyId) await fetchLocations(data.companyId)
                if (data.locationId) await fetchSubLocations(data.locationId)

                setDefaultValues({
                    ip: data.ipAddress,
                    name: data.ipAddressName,
                    clientGroup: data.clientGroupId || data.clientGroup?.id || (typeof data.clientGroup === 'string' ? data.clientGroup : undefined),
                    company: data.companyId || data.company?.id || (typeof data.company === 'string' ? data.company : undefined),
                    location: data.locationId || data.location?.id || (typeof data.location === 'string' ? data.location : undefined),
                    sublocation: data.subLocationId || data.subLocation?.id || (typeof data.subLocation === 'string' ? data.subLocation : undefined),
                    status: data.status,
                    note: data.remark || '',
                })
            } catch (error) {
                console.error('Failed to fetch ip address', error)
                toast.push(
                    <Notification title="Error" type="danger">
                        Failed to load IP Address
                    </Notification>
                )
                navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses`)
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
            const clientGroupId = copyFrom.clientGroupId || copyFrom.clientGroup?.id
            const companyId = copyFrom.companyId || copyFrom.company?.id
            const locationId = copyFrom.locationId || copyFrom.location?.id
            const subLocationId = copyFrom.subLocationId || copyFrom.subLocation?.id

            if (clientGroupId) await fetchCompanies(clientGroupId)
            if (companyId) await fetchLocations(companyId)
            if (locationId) await fetchSubLocations(locationId, companyId)

            setDefaultValues({
                ip: copyFrom.ipAddress,
                name: copyFrom.ipAddressName,
                clientGroup: clientGroupId,
                company: companyId,
                location: locationId,
                sublocation: subLocationId,
                status: copyFrom.status,
                note: copyFrom.remark,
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

            navigate(`${CONCEPTS_PREFIX_PATH}/ip-addresses`)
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
