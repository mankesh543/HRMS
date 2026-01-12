import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientLocationFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    /* ================= MODE ================= */

    const mode: FormMode = location.pathname.includes('/create')
        ? 'create'
        : location.pathname.includes('/view')
        ? 'view'
        : 'edit'

    const locationConfig = FORM_CONFIG_MAP.clientLocation

    /* ================= FETCH ================= */

    useEffect(() => {
        if (mode === 'create' || !id) return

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
    }, [mode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (mode === 'create') {
            console.log('Create client location', values)
        }

        if (mode === 'edit' && id) {
            console.log('Update client location', id, values)
        }

        navigate('/concepts/client-location')
    }

    const pageTitle =
        mode === 'create'
            ? 'Create Client Location'
            : mode === 'view'
            ? 'View Client Location'
            : 'Edit Client Location'

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={locationConfig.fields}
                validationSchema={
                    mode === 'view'
                        ? undefined
                        : locationConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    mode === 'edit'
                        ? 'Save Changes'
                        : 'Create Client Location'
                }
                mode={mode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientLocationFormPage
