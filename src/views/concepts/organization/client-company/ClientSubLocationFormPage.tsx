import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientSubLocationFormPage = () => {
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

    const subLocationConfig = FORM_CONFIG_MAP.clientSubLocation

    /* ================= FETCH ================= */

    useEffect(() => {
        if (mode === 'create' || !id) return

        setLoading(true)

        // TODO: replace with API
        setTimeout(() => {
            setDefaultValues({
                name: 'Sector 62',
                code: 'SEC-62',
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
            console.log('Create client sub location', values)
        }

        if (mode === 'edit' && id) {
            console.log('Update client sub location', id, values)
        }

        navigate('/concepts/organization/client-sub-location')
    }

    const pageTitle =
        mode === 'create'
            ? 'Create Client Sub Location'
            : mode === 'view'
            ? 'View Client Sub Location'
            : 'Edit Client Sub Location'

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={subLocationConfig.fields}
                validationSchema={
                    mode === 'view'
                        ? undefined
                        : subLocationConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    mode === 'edit'
                        ? 'Save Changes'
                        : 'Create Client Sub Location'
                }
                mode={mode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientSubLocationFormPage
