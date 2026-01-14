import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
type FormMode = 'create' | 'view' | 'edit'

const MyCompletedTaskFormPage = () => {
    const { mode, id } = useParams<{
        mode: FormMode
        id?: string
    }>()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>(
        {}
    )

    const formMode: FormMode = mode ?? 'create'
    const taskConfig = FORM_CONFIG_MAP.task

    /* ================= FETCH ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

        // TODO: replace with real API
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

        // after submit → back to dashboard / task list
        navigate(`${DASHBOARDS_PREFIX_PATH}/dashboard/project`)
    }

    /* ================= TITLE ================= */

    const pageTitle = "My Completed Task"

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

export default MyCompletedTaskFormPage
