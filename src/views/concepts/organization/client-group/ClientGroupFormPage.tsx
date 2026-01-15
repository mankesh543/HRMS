import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import { apiCreateClientGroup, CreateClientGroupPayload } from '@/services/ClientGroupService'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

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

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

        setTimeout(() => {
            setDefaultValues({
                name: 'Enterprise Clients',
                code: 'ENT-01',
                country: 'India',
                status: 'active',
                note: 'High value clients',
            })
            setLoading(false)
        }, 300)
    }, [formMode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = async (values: unknown) => {
        setLoading(true)
        try {
            if (formMode === 'create') {
                await apiCreateClientGroup(values as CreateClientGroupPayload)
                toast.push(
                    <Notification title={'Success'} type="success">
                        Client Group created successfully
                    </Notification>,
                )
                navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-group`)
            }

            // Placeholder for Edit
            if (formMode === 'edit' && id) {
                console.log('Update client group', id, values)
                navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-group`)
            }
        } catch (error: any) {
            toast.push(
                <Notification title={'Error'} type="danger">
                    {error.message || 'Failed to create client group'}
                </Notification>,
            )
        } finally {
            setLoading(false)
        }
    }

    /* ================= TITLE ================= */
    // ❗ title static
    const pageTitle = 'Client Group'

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
