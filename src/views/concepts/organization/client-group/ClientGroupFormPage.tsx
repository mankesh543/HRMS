import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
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

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create client group', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update client group', id, values)
        }

        // ✅ string interpolation fix
        navigate(`${CONCEPTS_PREFIX_PATH}/organization/client-group`)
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
