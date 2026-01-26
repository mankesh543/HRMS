import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'

type FormMode = 'create' | 'view' | 'edit'

const TaskFormPage = () => {
    const { mode, id } = useParams<{ mode: FormMode; id?: string }>()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({
        priority: 'Medium',
        deadline: new Date(Date.now() + 3 * 60 * 60 * 1000),
    })

    const formMode: FormMode = mode ?? 'create'
    const taskConfig = FORM_CONFIG_MAP.task

    /* ================= FETCH (VIEW / EDIT) ================= */

    useEffect(() => {
        if (formMode === 'create' || !id) return

        setLoading(true)

        // TODO: replace with API
        setTimeout(() => {
            setDefaultValues({
                assignedTo: 'user_1',
                taskTitle: 'Sample Task',
                deadline: new Date().toISOString().split('T')[0],
                priority: 'medium',
                project: 'project_1',
                remark: 'Sample remark for the task.',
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

        navigate('/dashboards/task-board')
    }

    /* ================= TITLE ================= */

    const pageTitle = "Task"

    /* ================= RENDER ================= */

    return (
        <StandardFormLayout title={pageTitle} mode={formMode}>
            <DynamicForm
                config={taskConfig.fields}
                validationSchema={
                    formMode === 'view' ? undefined : taskConfig.validationSchema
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

export default TaskFormPage
