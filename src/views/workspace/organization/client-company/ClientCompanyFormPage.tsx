import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetClientCompanyById,
    apiCreateClientCompany,
    apiUpdateClientCompany,
} from '@/services/ClientCompanyService'
import { apiGetActiveClientGroups } from '@/services/ClientGroupService'
import { toast } from '@/components/ui'
import { Notification } from '@/components/ui'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { revalidateTable } from '@/utils/revalidate'
import endpointConfig from '@/configs/endpoint.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientCompanyFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({})
    const [fields, setFields] = useState(FORM_CONFIG_MAP.clientCompany.fields)

    // Accurate mode detection
    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const clientCompanyConfig = FORM_CONFIG_MAP.clientCompany

    const pageTitle = formMode === 'view'
        ? 'View Company Details'
        : formMode === 'edit'
            ? 'Edit Client Company'
            : 'Create Client Company'

    // Fetch Client Groups for Dropdown
    useEffect(() => {
        const fetchGroups = async () => {
            try {
                const response: any = await apiGetActiveClientGroups()
                const data = response.data?.data || response.data || response
                const groups = Array.isArray(data) ? data : []
                const options = groups.map((g: any) => ({
                    label: `${g.groupName} (${g.groupCode})`,
                    value: g.id,
                }))

                setFields((prevFields) =>
                    prevFields.map((field) =>
                        field.name === 'group' ? { ...field, options } : field
                    )
                )
            } catch (error) {
                console.error('Failed to fetch client groups', error)
            }
        }

        fetchGroups()
    }, [])


    // Instant Hydration
    useEffect(() => {
        const rowData = (location.state as any)?.rowData
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            console.log('[HYDRATION] Client Company - Data found in state:', rowData)

            const groupId = rowData.groupId ||
                rowData.group?.id ||
                (typeof rowData.group === 'string' ? rowData.group : undefined)

            setDefaultValues({
                name: rowData.companyName || rowData.name || '',
                code: rowData.companyCode || rowData.code || '',
                group: groupId || '',
                address: rowData.address || '',
                status: rowData.status || 'Active',
                note: rowData.remark || rowData.note || '',
            })
        }
    }, [location.state, formMode])

    // Fetch Data for Edit/View
    useEffect(() => {
        if (formMode === 'create' || !id) return
        if ((location.state as any)?.rowData) return

        const fetchData = async () => {
            setLoading(true)
            try {
                const response: any = await apiGetClientCompanyById(id)
                const data = response.data?.data || response.data || response
                console.log('[FETCH] Client Company - Loaded from API:', data)

                const groupId = data.groupId || data.group?.id

                setDefaultValues({
                    name: data.companyName || data.name || '',
                    code: data.companyCode || data.code || '',
                    group: groupId || '',
                    address: data.address || '',
                    status: data.status || 'Active',
                    note: data.remark || data.note || '',
                })
            } catch (error) {
                console.error('Failed to fetch company', error)
                toast.push(
                    <Notification title="Error" type="danger">
                        Failed to load Client Company details
                    </Notification>
                )
                navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-company`)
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

        const groupId = copyFrom.groupId || copyFrom.group?.id

        setDefaultValues({
            name: copyFrom.companyName || copyFrom.name || '',
            code: copyFrom.companyCode || copyFrom.code || '',
            group: groupId || '',
            address: copyFrom.address || '',
            status: copyFrom.status || 'Active',
            note: copyFrom.remark || copyFrom.note || '',
        })
    }, [formMode, location.state])


    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const payload = {
                companyName: values.name,
                companyCode: values.code,
                groupId: values.group,
                address: values.address,
                status: values.status,
                remark: values.note,
            }

            if (formMode === 'create') {
                await apiCreateClientCompany(payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Client Company created successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            } else if (formMode === 'edit' && id) {
                await apiUpdateClientCompany(id, payload as any)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Client Company updated successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            }
            // Trigger table refresh
            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.clientCompanies)

            navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-company`)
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
                        : clientCompanyConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : clientCompanyConfig.submitLabel
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientCompanyFormPage
