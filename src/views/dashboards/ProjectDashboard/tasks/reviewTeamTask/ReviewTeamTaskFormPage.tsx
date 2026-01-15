import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'

type FormMode = 'create' | 'view' | 'edit'

const ReviewTeamTaskFormPage = () => {
    const { id } = useParams<{ id?: string }>()          // ✅ mode hata diya
    const location = useLocation()                       // ✅ add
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

    const taskConfig = FORM_CONFIG_MAP.task

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

        setTimeout(() => {
            setDefaultValues({
                taskNo: 'T-110011',
                taskTitle: 'Initial Task Setup',
                createdBy: 'Admin',
                assignedTo: 'User A',
                workingBy: 'User B',
                priority: 'medium',
                taskStatus: 'open',
                project: 'HRMS',
                additionalNote: 'Initial task note',
                remark: '',
            })
            setLoading(false)
        }, 300)
    }, [formMode, id])

    /* ================= SUBMIT ================= */

    const handleSubmit = (values: unknown) => {
        setLoading(true)

        if (formMode === 'create') {
            console.log('Create task', values)
        }

        if (formMode === 'edit' && id) {
            console.log('Update task', id, values)
        }

        // ✅ typo fix
        navigate(`${DASHBOARDS_PREFIX_PATH}/project`)
    }

    /* ================= TITLE ================= */
    // ❗ title same rahega
    const pageTitle = 'Team Review Task'

    return (
        <StandardFormLayout title={pageTitle} mode={formMode}>
            <DynamicForm
                config={taskConfig.fields}
                validationSchema={
                    formMode === 'view'
                        ? undefined
                        : taskConfig.validationSchema
                }
                defaultValues={defaultValues}
                submitButtonLabel={
                    formMode === 'edit' ? 'Save Changes' : 'Create Task'
                }
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default ReviewTeamTaskFormPage
