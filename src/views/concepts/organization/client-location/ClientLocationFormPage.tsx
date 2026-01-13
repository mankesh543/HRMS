import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientLocationFormPage = () => {
    const { mode, id } = useParams<{ mode: FormMode; id?: string }>()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    const formMode: FormMode = mode ?? 'create'
    const locationConfig = FORM_CONFIG_MAP.clientLocation

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

        // TODO: replace with API
        setTimeout(() => {
            setDefaultValues({
                name: 'Noida Office',
                code: 'NOI-01',
                city: 'Noida',
                state: 'UP',
            })
            setLoading(false)
        }, 300)
    }, [formMode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create client location', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update client location', id, values)
        }

        navigate('/concepts/organization/client-location')
    }

    const pageTitle =
        formMode === 'create'
            ? 'Create Client Location'
            : formMode === 'view'
                ? 'View Client Location'
                : 'Edit Client Location'

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={locationConfig.fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : locationConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : 'Create Client Location'
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientLocationFormPage
