import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import StandardFormLayout from '@/components/layouts/StandardFormLayout/StandardFormLayout'
import DynamicForm from '@/components/shared/DynamicForm/DynamicForm'
import { FORM_CONFIG_MAP } from '@/configs/formFieldsSchema.config'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import {
    apiGetTaskById,
    apiCreateTask,
    apiUpdateTask,
} from '@/services/TaskService'
import { apiGetActiveTeams } from '@/services/TeamService'
import { apiGetActiveGroups } from '@/services/GroupService'
import { apiGetActiveProjects } from '@/services/ProjectService'
import { toast, Notification } from '@/components/ui'
import useAuth from '@/auth/useAuth'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { revalidateTable } from '@/utils/revalidate'
import endpointConfig from '@/configs/endpoint.config'

const TaskFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({
        assignmentType: 'INDIVIDUAL',
        taskStatus: 'Pending',
        priority: 'Medium',
    })
    const [fields, setFields] = useState(FORM_CONFIG_MAP.task.fields)

    const formMode = location.pathname.includes('/edit/')
        ? 'edit'
        : location.search.includes('view=true')
            ? 'view'
            : 'create'

    const taskConfig = FORM_CONFIG_MAP.task

    const fetchDropdowns = async () => {
        try {
            const [usersResp, groupsResp, projectsResp] = await Promise.all([
                apiGetActiveTeams(),
                apiGetActiveGroups(),
                apiGetActiveProjects(),
            ])

            const getData = (resp: any) => resp.data?.data || resp.data || resp

            const rawUsers = getData(usersResp)
            const userOptions = [
                { label: 'Assign to Self', value: user?.userId || '' },
                ...(Array.isArray(rawUsers) ? rawUsers : []).map((u: any) => ({
                    label: `${u.teamName || ''} (${u.email || ''})`,
                    value: u.id,
                })).filter(o => o.value !== user?.userId)
            ]

            const rawGroups = getData(groupsResp)
            const groupOptions = (Array.isArray(rawGroups) ? rawGroups : []).map((g: any) => ({
                label: g.groupName,
                value: g.id,
            }))

            const rawProjects = getData(projectsResp)
            const projectOptions = (Array.isArray(rawProjects) ? rawProjects : []).map((p: any) => ({
                label: p.projectName,
                value: p.id,
            }))

            setFields((prev) => prev.map((f) => {
                if (f.name === 'assignedTo') return { ...f, options: userOptions }
                if (f.name === 'targetGroupId') return { ...f, options: groupOptions }
                if (f.name === 'projectId') return { ...f, options: projectOptions }
                return f
            }))
        } catch (e) {
            console.error('Dropdowns Fetch Error', e)
        }
    }

    useEffect(() => {
        fetchDropdowns()
    }, [user?.userId])

    useEffect(() => {
        const rowData = (location.state as any)?.rowData
        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            setDefaultValues({
                taskTitle: rowData.taskTitle,
                assignmentType: rowData.targetGroupId ? 'GROUP' : 'INDIVIDUAL',
                assignedTo: rowData.assignedTo,
                targetGroupId: rowData.targetGroupId,
                projectId: rowData.projectId,
                deadline: rowData.deadline ? new Date(rowData.deadline) : undefined,
                priority: rowData.priority,
                taskStatus: rowData.taskStatus,
                remark: rowData.additionalNote || '',
                attachment: rowData.attachment ? [rowData.attachment] : [],
            })
        }
    }, [location.state, formMode])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const formData = new FormData()

            // Map values to payload
            const payload: any = {
                taskTitle: values.taskTitle,
                projectId: values.projectId,
                deadline: values.deadline,
                priority: values.priority,
                taskStatus: values.taskStatus,
                additionalNote: values.remark,
                assignedTo: values.assignmentType === 'INDIVIDUAL' ? values.assignedTo : null,
                targetGroupId: values.assignmentType === 'GROUP' ? values.targetGroupId : null,
            }

            // Append all fields to FormData
            Object.keys(payload).forEach(key => {
                if (key === 'attachment') {
                    if (Array.isArray(values.attachment) && values.attachment[0] instanceof File) {
                        formData.append('files', values.attachment[0])
                    }
                } else if (payload[key] !== undefined && payload[key] !== null) {
                    formData.append(key, payload[key] instanceof Date ? payload[key].toISOString() : String(payload[key]))
                }
            })

            if (formMode === 'create') {
                await apiCreateTask(formData)
                toast.push(<Notification title="Success" type="success">Task created successfully</Notification>)
            } else if (formMode === 'edit' && id) {
                // For update, we might want to support JSON if no new file is uploaded
                // but let's keep it consistent for now.
                await apiUpdateTask(id, formData)
                toast.push(<Notification title="Success" type="success">Task updated successfully</Notification>)
            }
            // Trigger table refresh
            useReusableTableStore.getState().triggerRefresh()
            revalidateTable(endpointConfig.tasks)

            navigate(`${CONCEPTS_PREFIX_PATH}/tasks`)
        } catch (error: any) {
            toast.push(<Notification title="Error" type="danger">{error?.response?.data?.message || 'Failed to submit'}</Notification>)
        } finally {
            setLoading(false)
        }
    }

    return (
        <StandardFormLayout title={taskConfig.title} mode={formMode}>
            <DynamicForm
                config={fields}
                validationSchema={formMode === 'view' ? undefined : taskConfig.validationSchema}
                defaultValues={defaultValues}
                submitButtonLabel={formMode === 'edit' ? 'Save Changes' : taskConfig.submitLabel}
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
            />
        </StandardFormLayout>
    )
}

export default TaskFormPage
