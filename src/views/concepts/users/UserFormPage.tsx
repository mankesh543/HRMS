import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const UserFormPage = () => {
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

    const userConfig = FORM_CONFIG_MAP.user

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (mode === 'create' || !id) return

        setLoading(true)

        // TODO: replace with API
        setTimeout(() => {
            setDefaultValues({
                name: 'John Doe',
                email: 'john@example.com',
                phone: '9876543210',
                sublocation: 'Delhi',
                status: 'active',
                loginMethod: 'Password',
                address: 'New Delhi, India',
            })
            setLoading(false)
        }, 300)
    }, [mode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (mode === 'create') {
            console.log('Create user', values)
        }

        if (mode === 'edit' && id) {
            console.log('Update user', id, values)
        }

        navigate('/users')
    }

    /* ================= TITLE ================= */

    const pageTitle =
        mode === 'create'
            ? 'Create User'
            : mode === 'view'
            ? 'View User'
            : 'Edit User'

    /* ================= RENDER ================= */

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={userConfig.fields}
                validationSchema={
                    mode === 'view' ? undefined : userConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    mode === 'edit' ? 'Save Changes' : 'Create User'
                }
                mode={mode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default UserFormPage
