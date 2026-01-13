import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const ProjectFormPage = () => {
    const { mode, id } = useParams<{ mode: FormMode; id?: string }>()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    const formMode: FormMode = mode ?? 'create'
    const projectConfig = FORM_CONFIG_MAP.project

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

        // TODO: replace with API
        setTimeout(() => {
            setDefaultValues({
                name: 'HRMS Revamp',
                sublocation: 'Delhi',
                timeline: '6 Months',
                note: 'Internal HRMS project',
            })
            setLoading(false)
        }, 300)
    }, [formMode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create project', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update project', id, values)
        }

        navigate('/concepts/projects')
    }

    /* ================= TITLE ================= */

    const pageTitle =
        formMode === 'create'
            ? 'Create Project'
            : formMode === 'view'
                ? 'View Project'
                : 'Edit Project'

    /* ================= RENDER ================= */

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={projectConfig.fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : projectConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit' ? 'Save Changes' : 'Create Project'
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ProjectFormPage
