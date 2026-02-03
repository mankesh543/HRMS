import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import {
    apiGetClientGroupById,
    apiCreateClientGroup,
    apiUpdateClientGroup,
    type CreateClientGroupPayload,
    type UpdateClientGroupPayload,
} from '@/services/ClientGroupService'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { revalidateTable } from '@/utils/revalidate'
import endpointConfig from '@/configs/endpoint.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientGroupFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    // ✅ mode URL se detect
    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const groupConfig = FORM_CONFIG_MAP.clientGroup

    /* ================= INSTANT HYDRATION ================= */
    useEffect(() => {
        const rowData = (location.state as any)?.rowData
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            setDefaultValues({
                groupNo: rowData.groupNo || '',
                groupName: rowData.groupName || rowData.name || '',
                groupCode: rowData.groupCode || rowData.code || '',
                country: rowData.country || '',
                status: rowData.status || 'Active',
                remark: rowData.remark || rowData.note || '',
            })
        }
    }, [location.state, formMode])

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return
        if ((location.state as any)?.rowData) return

        const fetchClientGroup = async () => {
            setLoading(true)
            try {
                const response: any = await apiGetClientGroupById(id)
                const data = response.data?.data || response.data || response

                setDefaultValues({
                    groupNo: data.groupNo || '',
                    groupName: data.groupName || data.name || '',
                    groupCode: data.groupCode || data.code || '',
                    country: data.country || '',
                    status: data.status || 'Active',
                    remark: data.remark || data.note || '',
                })
            } catch (error: any) {
                console.error('[FORM_ERROR] Failed to fetch:', error)
                toast.push(
                    <Notification title={'Error'} type="danger">
                        {error?.response?.data?.message || 'Failed to fetch client group'}
                    </Notification>,
                )
                navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-group`)
            } finally {
                setLoading(false)
            }
        }

        fetchClientGroup()
    }, [formMode, id, navigate, location.state])

    /* ================= HANDLE COPY MODE ================= */

    useEffect(() => {
        if (formMode !== 'create') return
        const copyFrom = (location.state as any)?.copyFrom
        if (!copyFrom) return

        setDefaultValues({
            groupName: copyFrom.groupName || copyFrom.name || '',
            groupCode: copyFrom.groupCode || copyFrom.code || '',
            country: copyFrom.country || '',
            status: copyFrom.status || 'Active',
            remark: copyFrom.remark || copyFrom.note || '',
        })
    }, [formMode, location.state])

    /* ================= SUBMIT ================= */

    const handleSubmit = async (values: unknown) => {
        setLoading(true)
        try {
            if (formMode === 'create') {
                await apiCreateClientGroup(values as CreateClientGroupPayload)
                toast.push(
                    <Notification title={'Success'} type="success" variant="centered">
                        Client Group created successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            }

            if (formMode === 'edit' && id) {
                const payload: UpdateClientGroupPayload = {
                    groupName: (values as any).groupName,
                    groupCode: (values as any).groupCode,
                    country: (values as any).country,
                    status: (values as any).status,
                    remark: (values as any).remark,
                }
                await apiUpdateClientGroup(id, payload)
                toast.push(
                    <Notification title={'Success'} type="success" variant="centered">
                        Client Group updated successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            }
            // Trigger table refresh
            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.clientGroups)

            navigate(`${WORKSPACE_PREFIX_PATH}/organization/client-group`)
        } catch (error: any) {
            toast.push(
                <Notification title={'Error'} type="danger" variant="centered">
                    {error?.response?.data?.message || error.message || 'Operation failed'}
                </Notification>,
                { placement: 'middle-center' }
            )
        } finally {
            setLoading(false)
        }
    }

    /* ================= TITLE ================= */
    const pageTitle = formMode === 'view'
        ? 'View Client Group'
        : formMode === 'edit'
            ? 'Edit Client Group'
            : 'Create Client Group'

    return (
        <StandardFormLayout title={pageTitle} mode={formMode}>
            <DynamicForm
                config={groupConfig.fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : groupConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : 'Create Client Group'
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientGroupFormPage
