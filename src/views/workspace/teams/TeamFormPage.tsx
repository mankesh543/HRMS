import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetTeamById,
    apiCreateTeam,
    apiUpdateTeam,
} from '@/services/TeamService'
import { apiGetActiveClientGroups } from '@/services/ClientGroupService'
import { apiGetClientCompanies } from '@/services/ClientCompanyService'
import { apiGetClientLocations } from '@/services/ClientLocationService'
import { apiGetSubLocations } from '@/services/SubLocationService'
import { apiGetRolesPermissionsRoles } from '@/services/AccontsService'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { useSessionUser } from '@/store/authStore'
import { revalidateTable } from '@/utils/revalidate'
import endpointConfig from '@/configs/endpoint.config'

type FormMode = 'create' | 'view' | 'edit'

const TeamFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({})
    const [fields, setFields] = useState(FORM_CONFIG_MAP.user.fields)
    const currentUser = useSessionUser((state) => state.user)

    const isAdminUser = (() => {
        const roleRaw = currentUser?.role || ''
        const normalized = roleRaw.toString().trim().replace(/\s+/g, '_').toUpperCase()
        return normalized === 'ADMIN' || normalized === 'SUPER_ADMIN'
    })()

    // Detect mode from URL
    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const teamConfig = FORM_CONFIG_MAP.user

    const pageTitle = formMode === 'view'
        ? 'View Team Details'
        : formMode === 'edit'
            ? 'Edit Team'
            : 'Create Team'

    // --- Field Fetchers ---
    const fetchRoles = async () => {
        try {
            const resp: any = await apiGetRolesPermissionsRoles()
            const roles = Array.isArray(resp) ? resp : (resp?.data || [])
            const filteredRoles = isAdminUser
                ? roles
                : roles.filter((r: any) => {
                    const name = (r?.name || '').toString().trim().replace(/\s+/g, '_').toUpperCase()
                    return name !== 'ADMIN' && name !== 'SUPER_ADMIN'
                })
            const options = filteredRoles.map((r: any) => ({
                label: r.name,
                value: r.id,
            }))
            setFields((prev) => prev.map((f) => (f.name === 'roleId' ? { ...f, options } : f)))
        } catch (e) {
            console.error('Roles Fetch Error', e)
        }
    }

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
        fetchRoles()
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

            const loadOptionsAndSetDefaults = async () => {
                const groupId = rowData.clientGroupId ||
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
                if (groupId) await fetchCompanies(groupId)
                if (companyId) await fetchLocations(companyId)
                if (locationId) await fetchSubLocations(locationId)

                setDefaultValues({
                    name: rowData.teamName || rowData.name || '',
                    email: rowData.email || '',
                    phone: rowData.phone || '',
                    roleId: rowData.roleId || '',
                    clientGroup: groupId || '',
                    company: companyId || '',
                    location: locationId || '',
                    sublocation: subLocationId || '',
                    status: rowData.status || 'Active',
                    loginMethod: rowData.loginMethod || 'General',
                    note: rowData.remark || rowData.note || '',
                })
            }
            loadOptionsAndSetDefaults()
        }
    }, [location.state, formMode])

    // Fetch Data for Edit/View & Pre-load Options (API Fallback)
    useEffect(() => {
        if (formMode === 'create' || !id) return
        if ((location.state as any)?.rowData) return

        const fetchData = async () => {
            setLoading(true)
            try {
                const response: any = await apiGetTeamById(id)
                const data = response.data?.data || response.data || response

                // Cascading Fetch
                const groupId = data.clientGroupId || data.clientGroup?.id
                const companyId = data.companyId || data.company?.id
                const locationId = data.locationId || data.location?.id
                const subLocationId = data.subLocationId || data.subLocation?.id

                if (groupId) await fetchCompanies(groupId)
                if (companyId) await fetchLocations(companyId)
                if (locationId) await fetchSubLocations(locationId)

                setDefaultValues({
                    name: data.teamName || data.name || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    roleId: data.roleId || '',
                    clientGroup: groupId || '',
                    company: companyId || '',
                    location: locationId || '',
                    sublocation: subLocationId || '',
                    status: data.status || 'Active',
                    loginMethod: data.loginMethod || 'General',
                    note: data.remark || data.note || '',
                })
            } catch (error) {
                console.error('Failed to fetch team', error)
                toast.push(
                    <Notification title="Error" type="danger">
                        Failed to load Team
                    </Notification>
                )
                navigate(`${WORKSPACE_PREFIX_PATH}/teams`)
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
                name: copyFrom.teamName || copyFrom.name || '',
                email: copyFrom.email || '',
                phone: copyFrom.phone || '',
                roleId: copyFrom.roleId || '',
                clientGroup: clientGroupId || '',
                company: companyId || '',
                location: locationId || '',
                sublocation: subLocationId || '',
                status: copyFrom.status || 'Active',
                loginMethod: copyFrom.loginMethod || 'General',
                note: copyFrom.remark || copyFrom.note || '',
            })
        }
        loadCopyData()
    }, [formMode, location.state])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const payload: any = {
                teamName: values.name,
                email: values.email,
                phone: values.phone,
                roleId: values.roleId,
                clientGroupId: values.clientGroup,
                companyId: values.company || null,
                locationId: values.location || null,
                subLocationId: values.sublocation || null,
                status: values.status,
                loginMethod: values.loginMethod,
                remark: values.note,
            }

            // Include password only for create mode
            if (formMode === 'create' && values.password) {
                payload.password = values.password
            }

            if (formMode === 'create') {
                await apiCreateTeam(payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Team created successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            } else if (formMode === 'edit' && id) {
                await apiUpdateTeam(id, payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Team updated successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            }
            // Trigger table refresh
            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.teams)

            navigate(`${WORKSPACE_PREFIX_PATH}/teams`)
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
                        : teamConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : teamConfig.submitLabel
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
                onFieldChange={handleFieldChange}
            />
        </StandardFormLayout>
    )
}

export default TeamFormPage
