import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import {
    apiGetClientGroupById,
    apiCreateClientGroup,
    apiUpdateClientGroup,
    type CreateClientGroupPayload,
    type UpdateClientGroupPayload,
} from '@/services/ClientGroupService'

type FormMode = 'create' | 'view' | 'edit'

const ClientGroupFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    // Detect mode from URL
    const formMode: FormMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.pathname.includes('/view/')
            ? 'view'
            : 'create'

    const groupConfig = FORM_CONFIG_MAP.clientGroup

    /* ================= FETCH DATA (for edit/view mode) ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        const fetchClientGroup = async () => {
            setLoading(true)
            try {
                const response: any = await apiGetClientGroupById(id)

                // 💡 Nestor wrapper unwrap: Backend returns { success, message, data, path }
                const data = response.data || response

                console.log('[FORM_DEBUG] Fetched data:', data)

                setDefaultValues({
                    groupName: data.groupName || '',
                    groupCode: data.groupCode || '',
                    country: data.country || '',
                    status: data.status || 'ACTIVE',
                    remark: data.remark || '',
                })
            } catch (error: any) {
                console.error('[FORM_ERROR] Failed to fetch:', error)
                toast.push(
                    <Notification type="danger" title="Error">
                        {error?.response?.data?.message || 'Failed to fetch client group'}
                    </Notification>,
                    { placement: 'top-center' }
                )
                navigate(`${CONCEPTS_PREFIX_PATH}/client-groups`)
            } finally {
                setLoading(false)
            }
        }

        fetchClientGroup()
    }, [formMode, id, navigate])

    /* ================= HANDLE COPY MODE ================= */

    useEffect(() => {
        if (formMode !== 'create') return

        const copyFrom = (location.state as any)?.copyFrom
        if (!copyFrom) return

        console.log('[COPY_MODE] Pre-filling form with:', copyFrom)

        setDefaultValues({
            groupName: copyFrom.groupName || '',
            groupCode: copyFrom.groupCode || '',
            country: copyFrom.country || '',
            status: 'ACTIVE', // Reset to default
            remark: copyFrom.remark || '',
        })
    }, [formMode, location.state])

    /* ================= SUBMIT HANDLER ================= */

    const handleSubmit = async (values: unknown) => {
        setLoading(true)

        try {
            if (formMode === 'create') {
                const payload = values as CreateClientGroupPayload
                await apiCreateClientGroup(payload)

                toast.push(
                    <Notification type="success" title="Success">
                        Client group created successfully
                    </Notification>,
                    { placement: 'top-center' }
                )
            }

            if (formMode === 'edit' && id) {
                const payload = values as UpdateClientGroupPayload
                await apiUpdateClientGroup(id, payload)

                toast.push(
                    <Notification type="success" title="Success">
                        Client group updated successfully
                    </Notification>,
                    { placement: 'top-center' }
                )
            }

            // Navigate back to list
            navigate(`${CONCEPTS_PREFIX_PATH}/client-groups`)
        } catch (error: any) {
            toast.push(
                <Notification type="danger" title="Error">
                    {error?.response?.data?.message || 'Operation failed'}
                </Notification>,
                { placement: 'top-center' }
            )
        } finally {
            setLoading(false)
        }
    }

    /* ================= PAGE TITLE ================= */
    const pageTitle =
        formMode === 'create'
            ? 'Create Client Group'
            : formMode === 'edit'
                ? 'Edit Client Group'
                : 'View Client Group'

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
