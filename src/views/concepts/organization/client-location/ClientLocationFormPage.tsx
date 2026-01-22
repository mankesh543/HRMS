import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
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

type FormMode = 'create' | 'view' | 'edit'

const ClientLocationFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const locationRoute = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({})
    const [fields, setFields] = useState(FORM_CONFIG_MAP.clientLocation.fields)

    const formMode: FormMode = locationRoute.pathname.includes('/edit/')
        ? 'edit'
        : locationRoute.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const clientLocationConfig = FORM_CONFIG_MAP.clientLocation

    // Fetches and updates company options
    const fetchCompanies = async () => {
        try {
            const response: any = await apiGetActiveClientCompanies()
            const data = response.data?.data || response.data || response
            const companies = Array.isArray(data) ? data : []

            const options = companies.map((c: any) => ({
                label: `${c.companyName} (${c.companyCode})`,
                value: c.id,
            }))
            setFields((prev) => prev.map((f) => (f.name === 'company' ? { ...f, options } : f)))
        } catch (error) {
            console.error('Failed to fetch companies', error)
            toast.push(
                <Notification title="Error" type="danger">
                    Failed to load Companies
                </Notification>
            )
        }
    }

    // Initial Fetch (Only Companies)
    useEffect(() => {
        fetchCompanies()
    }, [])

    const handleFieldChange = (fieldName: string, value: any, { setValue }: any) => {
        // No dependent fields for now
    }

    // Instant Hydration
    useEffect(() => {
        const rowData = (locationRoute.state as any)?.rowData
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            console.log('[INSTANT_LOAD] Client Location - Hydrating from state:', rowData)
            setDefaultValues({
                name: rowData.locationName || rowData.name,
                code: rowData.locationCode || rowData.code,
                company: rowData.companyId || rowData.company,
                address: rowData.address,
                status: rowData.status,
                note: rowData.remark || rowData.note || '',
            })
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
                const data = response.data || response
                // Pre-load options
                await fetchCompanies()

                setDefaultValues({
                    name: data.locationName,
                    code: data.locationCode,
                    company: data.companyId,
                    address: data.address,
                    status: data.status,
                    note: data.remark || '',
                })
            } catch (error) {
                console.error('Failed to fetch client location', error)
                toast.push(
                    <Notification title="Error" type="danger">
                        Failed to load Location
                    </Notification>
                )
                navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location`)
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
            await fetchCompanies()

            setDefaultValues({
                name: copyFrom.locationName,
                code: copyFrom.locationCode,
                company: copyFrom.companyId,
                address: copyFrom.address,
                status: copyFrom.status,
                note: copyFrom.remark || '',
            })
        }
        loadCopyOptions()
    }, [formMode, locationRoute.state])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const payload = {
                locationName: values.name,
                locationCode: values.code,
                companyId: values.company,
                address: values.address,
                status: values.status,
                remark: values.note,
            }

            if (formMode === 'create') {
                await apiCreateClientLocation(payload as any)
                toast.push(
                    <Notification title="Success" type="success">
                        Client Location created successfully
                    </Notification>
                )
            } else if (formMode === 'edit' && id) {
                await apiUpdateClientLocation(id, payload as any)
                toast.push(
                    <Notification title="Success" type="success">
                        Client Location updated successfully
                    </Notification>
                )
            }
            // Trigger table refresh
            useReusableTableStore.getState().triggerRefresh()

            navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-location`)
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
        <StandardFormLayout title={clientLocationConfig.title} mode={formMode}>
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
            />
        </StandardFormLayout>
    )
}

export default ClientLocationFormPage
