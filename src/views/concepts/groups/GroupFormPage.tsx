import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const GroupFormPage = () => {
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

    const groupConfig = FORM_CONFIG_MAP.group

    /* ================= FETCH ================= */

    useEffect(() => {
        if (mode === 'create' || !id) return

        setLoading(true)

        // TODO: API
        setTimeout(() => {
            setDefaultValues({
                name: 'Admin Group',
                sublocation: 'Delhi',
                project: 'HRMS',
                note: 'Main admin group',
            })
            setLoading(false)
        }, 300)
    }, [mode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (mode === 'create') {
            console.log('Create group', values)
        }

        if (mode === 'edit' && id) {
            console.log('Update group', id, values)
        }

        navigate('/concepts/groups')
    }

    const pageTitle =
        mode === 'create'
            ? 'Create Group'
            : mode === 'view'
            ? 'View Group'
            : 'Edit Group'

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
                    mode === 'edit' ? 'Save Changes' : 'Create Group'
                }
                mode={mode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default GroupFormPage
