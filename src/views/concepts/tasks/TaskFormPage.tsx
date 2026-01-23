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
import { apiGetActiveGroups, apiGetMyGroups } from '@/services/GroupService'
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
            // Fetch user's team info first to get hierarchy and permissions
            let userTeamInfo: any = null
            try {
                const teamsResp = await apiGetActiveTeams()
                const allTeams = Array.isArray(teamsResp) ? teamsResp : teamsResp?.data || []

                // Find current user's team by matching email
                userTeamInfo = allTeams.find((t: any) => t.email === user?.email)
            } catch (e) {
                console.warn('Could not fetch user team info', e)
            }

            const [groupsResp, projectsResp] = await Promise.all([
                apiGetMyGroups(),
                apiGetActiveProjects(),
            ])

            const getData = (resp: any) => resp.data?.data || resp.data || resp

            // Build Assign To options
            const assignToOptions: any[] = []

            // 1. Add Self
            assignToOptions.push({
                label: '👤 Assign to Self',
                value: `USER:${user?.userId || ''}`,
            })

            // 2. Add filtered Teams
            if (userTeamInfo) {
                try {
                    const teamsResp = await apiGetActiveTeams()
                    const allTeams = Array.isArray(teamsResp) ? teamsResp : teamsResp?.data || []

                    const filteredTeams = allTeams.filter((team: any) => {
                        // Don't show self
                        if (team.id === userTeamInfo.id) return false

                        // Check hierarchy: Equal or Child
                        // Logic: If User has a specific Permission Scope (e.g. Location), Team must match it.
                        // If User is at a higher level (Scope is null), they can see children.

                        const matchClientGroup = !userTeamInfo.clientGroupId || team.clientGroupId === userTeamInfo.clientGroupId;
                        const matchCompany = !userTeamInfo.companyId || team.companyId === userTeamInfo.companyId;
                        const matchLocation = !userTeamInfo.locationId || team.locationId === userTeamInfo.locationId;
                        const matchSubLocation = !userTeamInfo.subLocationId || team.subLocationId === userTeamInfo.subLocationId;

                        const isEqualOrChild = matchClientGroup && matchCompany && matchLocation && matchSubLocation;

                        if (!isEqualOrChild) return false

                        // Check permissions
                        const hasOutboundPermission = userTeamInfo.taskAssignPermission === true
                        const hasInboundPermission = team.taskAssignPermission === true

                        return hasOutboundPermission && hasInboundPermission
                    })

                    filteredTeams.forEach((team: any) => {
                        assignToOptions.push({
                            label: `👥 ${team.teamName || ''} (${team.email || ''})`,
                            value: `TEAM:${team.id}`,
                        })
                    })
                } catch (e) {
                    console.error('Error filtering teams', e)
                }
            }

            // 3. Add Groups where user is a member
            const rawGroups = getData(groupsResp)
            if (Array.isArray(rawGroups) && user?.userId) {
                rawGroups.forEach((group: any) => {
                    assignToOptions.push({
                        label: `📁 ${group.groupName}`,
                        value: `GROUP:${group.id}`,
                    })
                })
            }

            const rawProjects = getData(projectsResp)
            const projectOptions = (Array.isArray(rawProjects) ? rawProjects : []).map((p: any) => ({
                label: p.projectName,
                value: p.id,
            }))

            setFields((prev) => prev.map((f) => {
                if (f.name === 'assignedTo') return { ...f, options: assignToOptions }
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
            // Convert back to prefixed format for editing
            let assignedToValue = ''
            if (rowData.targetGroupId) {
                assignedToValue = `GROUP:${rowData.targetGroupId}`
            } else if (rowData.targetTeamId) {
                assignedToValue = `TEAM:${rowData.targetTeamId}`
            } else if (rowData.assignedTo) {
                assignedToValue = `USER:${rowData.assignedTo}`
            }

            setDefaultValues({
                taskTitle: rowData.taskTitle,
                assignedTo: assignedToValue,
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

            // Parse the prefixed assignedTo value
            const assignedToValue = values.assignedTo || ''
            const [assignType, assignId] = assignedToValue.split(':')

            // Map values to payload
            const payload: any = {
                taskTitle: values.taskTitle,
                projectId: values.projectId,
                deadline: values.deadline,
                priority: values.priority,
                taskStatus: values.taskStatus,
                additionalNote: values.remark,
                assignedTo: assignType === 'USER' ? assignId : null,
                targetGroupId: assignType === 'GROUP' ? assignId : null,
                targetTeamId: assignType === 'TEAM' ? assignId : null,
            }

            // Append all fields to FormData
            Object.keys(payload).forEach(key => {
                if (key === 'attachment') {
                    if (Array.isArray(values.attachment) && values.attachment[0] instanceof File) {
                        formData.append('files', values.attachment[0])
                    }
                } else if (payload[key] !== undefined && payload[key] !== null) {
                    let value = payload[key];
                    if (key === 'deadline' && value) {
                        try {
                            value = new Date(value).toISOString();
                        } catch (e) {
                            console.error('Invalid date', value);
                        }
                    } else if (value instanceof Date) {
                        value = value.toISOString();
                    }
                    formData.append(key, String(value))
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
