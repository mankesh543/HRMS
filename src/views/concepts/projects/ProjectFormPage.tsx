import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const ProjectFormPage = () => {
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

    const projectConfig = FORM_CONFIG_MAP.project

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (mode === 'create' || !id) return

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
    }, [mode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (mode === 'create') {
            console.log('Create project', values)
        }

        if (mode === 'edit' && id) {
            console.log('Update project', id, values)
        }

        navigate('/concepts/project')
    }

    /* ================= TITLE ================= */

    const pageTitle =
        mode === 'create'
            ? 'Create Project'
            : mode === 'view'
            ? 'View Project'
            : 'Edit Project'

    /* ================= RENDER ================= */

    return (
        <StandardFormLayout title={pageTitle}>
            <DynamicForm
                config={projectConfig.fields}
                validationSchema={
                    mode === 'view'
                        ? undefined
                        : projectConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    mode === 'edit' ? 'Save Changes' : 'Create Project'
                }
                mode={mode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ProjectFormPage
