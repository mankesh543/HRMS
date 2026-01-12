import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientGroupFormPage = () => {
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

    const groupConfig = FORM_CONFIG_MAP.clientGroup

    /* ================= FETCH ================= */

    useEffect(() => {
        if (mode === 'create' || !id) return

        setLoading(true)

        // TODO: API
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
    }, [mode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (mode === 'create') {
            console.log('Create client group', values)
        }

        if (mode === 'edit' && id) {
            console.log('Update client group', id, values)
        }

        navigate('/concepts/client-group')
    }

    const pageTitle =
        mode === 'create'
            ? 'Create Client Group'
            : mode === 'view'
            ? 'View Client Group'
            : 'Edit Client Group'

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={groupConfig.fields}
                validationSchema={
                    mode === 'view'
                        ? undefined
                        : groupConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    mode === 'edit'
                        ? 'Save Changes'
                        : 'Create Client Group'
                }
                mode={mode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientGroupFormPage
