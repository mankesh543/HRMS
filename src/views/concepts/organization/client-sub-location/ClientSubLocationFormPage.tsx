import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientSubLocationFormPage = () => {
    const { mode, id } = useParams<{ mode: FormMode; id?: string }>()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    const formMode: FormMode = mode ?? 'create'
    const subLocationConfig = FORM_CONFIG_MAP.clientSubLocation

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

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
    }, [formMode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create client sub location', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update client sub location', id, values)
        }

        navigate('/concepts/organization/client-sub-location')
    }

    const pageTitle =
        formMode === 'create'
            ? 'Create Client Sub Location'
            : formMode === 'view'
                ? 'View Client Sub Location'
                : 'Edit Client Sub Location'

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={subLocationConfig.fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : subLocationConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit'
                        ? 'Save Changes'
                        : 'Create Client Sub Location'
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientSubLocationFormPage
