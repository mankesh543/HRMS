import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const UserFormPage = () => {
    const { mode, id } = useParams<{ mode: FormMode; id?: string }>()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    const formMode: FormMode = mode ?? 'create'
    const userConfig = FORM_CONFIG_MAP.user

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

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
    }, [formMode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create user', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update user', id, values)
        }

        navigate('/concepts/users')
    }

    /* ================= TITLE ================= */

    const pageTitle =
        formMode === 'create'
            ? 'Create User'
            : formMode === 'view'
                ? 'View User'
                : 'Edit User'

    /* ================= RENDER ================= */

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={userConfig.fields}
                validationSchema={
                    formMode === 'view' ? undefined : userConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit' ? 'Save Changes' : 'Create User'
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default UserFormPage
