import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const GroupFormPage = () => {
    const { mode, id } = useParams<{ mode: FormMode; id?: string }>()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    const formMode: FormMode = mode ?? 'create'
    const groupConfig = FORM_CONFIG_MAP.group

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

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
    }, [formMode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create group', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update group', id, values)
        }

        navigate('/concepts/groups')
    }

    const pageTitle =
        formMode === 'create'
            ? 'Create Group'
            : formMode === 'view'
                ? 'View Group'
                : 'Edit Group'

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={groupConfig.fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : groupConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit' ? 'Save Changes' : 'Create Group'
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default GroupFormPage
