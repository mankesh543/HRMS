import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetProjectById,
    apiCreateProject,
    apiUpdateProject,
} from '@/services/ProjectService'
import { apiGetActiveClientGroups } from '@/services/ClientGroupService'
import { apiGetClientCompanies } from '@/services/ClientCompanyService'
import { apiGetClientLocations } from '@/services/ClientLocationService'
import { apiGetSubLocations, apiGetActiveSubLocations } from '@/services/SubLocationService'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import { revalidateTable } from '@/utils/revalidate'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import endpointConfig from '@/configs/endpoint.config'

type FormMode = 'create' | 'view' | 'edit'

const ProjectFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({})
    const [fields, setFields] = useState(FORM_CONFIG_MAP.project.fields)

    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const projectConfig = FORM_CONFIG_MAP.project

    const pageTitle = formMode === 'view'
        ? 'View Project Details'
        : formMode === 'edit'
            ? 'Edit Project'
            : 'Create Project'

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
        } catch (error) {
            console.error('Failed to fetch sub-locations', error)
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
            console.log('[HYDRATION] Project - Data found in state:', rowData)
            // Load options first, then set values
            const loadOptionsAndSetDefaults = async () => {
                const groupId = rowData.clientGroupId ||
                    rowData.clientGroup?.id ||
                    rowData.subLocation?.location?.company?.group?.id ||
                    rowData.group?.id ||
                    rowData.company?.group?.id

                const companyId = rowData.companyId ||
                    rowData.company?.id ||
                    rowData.subLocation?.location?.company?.id ||
                    (typeof rowData.company === 'object' ? rowData.company?.id : rowData.company)

                const locationId = rowData.locationId ||
                    rowData.location?.id ||
                    rowData.subLocation?.location?.id ||
                    (typeof rowData.location === 'object' ? rowData.location?.id : rowData.location)

                const subLocationId = rowData.subLocationId ||
                    rowData.subLocation?.id ||
                    (typeof rowData.sublocation === 'object' ? rowData.sublocation?.id : rowData.sublocation)

                // Load options in sequence
                if (groupId) await fetchCompanies(groupId)
                if (companyId) await fetchLocations(companyId)
                if (locationId) await fetchSubLocations(locationId, companyId)

                // Now set default values after options are loaded
                setDefaultValues({
                    name: rowData.projectName || rowData.name || '',
                    clientGroup: groupId || '',
                    company: companyId || '',
                    location: locationId || '',
                    sublocation: subLocationId || '',
                    deadline: rowData.deadline ? new Date(rowData.deadline) : undefined,
                    priority: rowData.priority || 'Medium',
                    status: rowData.status || 'Active',
                    note: rowData.remark || rowData.note || '',
                })
            }

            loadOptionsAndSetDefaults()
        }
    }, [location.state, formMode])

    // Fetch Data for Edit/View & Pre-load Options
    useEffect(() => {
        if (formMode === 'create' || !id) return
        if ((location.state as any)?.rowData) return

        const fetchData = async () => {
            setLoading(true)
            try {
                const response: any = await apiGetProjectById(id)
                const data = response.data?.data || response.data || response
                console.log('[FETCH] Project - Loaded from API:', data)

                // Extract hierarchical IDs
                const groupId = data.clientGroupId || data.clientGroup?.id || data.subLocation?.location?.company?.group?.id || data.company?.group?.id
                const companyId = data.companyId || data.company?.id || data.subLocation?.location?.companyId || data.subLocation?.location?.company?.id
                const locationId = data.locationId || data.location?.id || data.subLocation?.locationId || data.subLocation?.location?.id
                const subLocationId = data.subLocationId || data.subLocation?.id

                // Pre-load options in sequence
                if (groupId) {
                    await fetchGroups()
                    await fetchCompanies(groupId)
                }
                if (companyId) await fetchLocations(companyId)
                if (locationId) await fetchSubLocations(locationId, companyId)

                setDefaultValues({
                    name: data.projectName || data.name || '',
                    clientGroup: groupId || '',
                    company: companyId || '',
                    location: locationId || '',
                    sublocation: subLocationId || '',
                    deadline: data.deadline ? new Date(data.deadline) : undefined,
                    priority: data.priority || 'Medium',
                    status: data.status || 'Active',
                    note: data.remark || data.note || '',
                })
            } catch (error) {
                console.error('Failed to fetch project', error)
                toast.push(
                    <Notification title="Error" type="danger">
                        Failed to load Project details
                    </Notification>
                )
                navigate(`${WORKSPACE_PREFIX_PATH}/projects`)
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

        const loadCopyOptions = async () => {
            const groupId = copyFrom.clientGroupId || copyFrom.clientGroup?.id || copyFrom.subLocation?.location?.company?.group?.id || copyFrom.group?.id
            const companyId = copyFrom.companyId || copyFrom.company?.id || copyFrom.subLocation?.location?.company?.id || (typeof copyFrom.company === 'object' ? copyFrom.company?.id : copyFrom.company)
            const locationId = copyFrom.locationId || copyFrom.location?.id || copyFrom.subLocation?.location?.id || (typeof copyFrom.location === 'object' ? copyFrom.location?.id : copyFrom.location)
            const subLocationId = copyFrom.subLocationId || copyFrom.subLocation?.id || (typeof copyFrom.sublocation === 'object' ? copyFrom.sublocation?.id : copyFrom.sublocation)

            if (groupId) {
                await fetchGroups()
                await fetchCompanies(groupId)
            }
            if (companyId) await fetchLocations(companyId)
            if (locationId) await fetchSubLocations(locationId, companyId)

            setDefaultValues({
                name: copyFrom.projectName || copyFrom.name || '',
                clientGroup: groupId || '',
                company: companyId || '',
                location: locationId || '',
                sublocation: subLocationId || '',
                deadline: copyFrom.deadline ? new Date(copyFrom.deadline) : undefined,
                priority: copyFrom.priority || 'Medium',
                status: copyFrom.status || 'Active',
                note: copyFrom.remark || copyFrom.note || '',
            })
        }
        loadCopyOptions()
    }, [formMode, location.state])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const payload = {
                projectName: values.name,
                clientGroupId: values.clientGroup,
                companyId: values.company || undefined,
                locationId: values.location || undefined,
                subLocationId: values.sublocation || undefined,
                deadline: values.deadline ? new Date(values.deadline).toISOString() : undefined,
                priority: values.priority,
                status: values.status,
                remark: values.note,
            }

            if (formMode === 'create') {
                await apiCreateProject(payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Project created successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            } else if (formMode === 'edit' && id) {
                await apiUpdateProject(id, payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Project updated successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            }
            // Trigger table refresh
            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.projects)

            navigate(`${WORKSPACE_PREFIX_PATH}/projects`)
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
                        : projectConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : projectConfig.submitLabel
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
                onFieldChange={handleFieldChange}
            />
        </StandardFormLayout>
    )
}

export default ProjectFormPage
