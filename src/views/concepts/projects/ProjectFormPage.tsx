import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

type FormMode = 'create' | 'view' | 'edit'

const ProjectFormPage = () => {
    const { id } = useParams<{ id?: string }>()     // ✅ mode hata diya
    const location = useLocation()                  // ✅ add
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

    const projectConfig = FORM_CONFIG_MAP.project

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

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

        navigate(`${CONCEPTS_PREFIX_PATH}/projects`)
    }

    /* ================= TITLE ================= */
    // ❗ title static
    const pageTitle = 'Project'

    return (
        <StandardFormLayout title={pageTitle} mode={formMode}>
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
