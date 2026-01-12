import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicCreateForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const ClientCompanyFormPage = () => {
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

    const companyConfig = FORM_CONFIG_MAP.clientCompany

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (mode === 'create' || !id) return

        setLoading(true)

        // 🔴 replace with API later
        setTimeout(() => {
            setDefaultValues({
                name: 'ABC Pvt Ltd',
                code: 'ABC-001',
                city: 'Delhi',
                state: 'Delhi',
            })
            setLoading(false)
        }, 300)
    }, [mode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (mode === 'create') {
            console.log('Create company', values)
        }

        if (mode === 'edit' && id) {
            console.log('Update company', id, values)
        }

        navigate('/concepts/client-company')
    }

    const pageTitle =
        mode === 'create'
            ? 'Create Client Company'
            : mode === 'view'
            ? 'View Client Company'
            : 'Edit Client Company'

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={companyConfig.fields}
                validationSchema={
                    mode === 'view'
                        ? undefined
                        : companyConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    mode === 'edit'
                        ? 'Save Changes'
                        : 'Create Client Company'
                }
                mode={mode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ClientCompanyFormPage
