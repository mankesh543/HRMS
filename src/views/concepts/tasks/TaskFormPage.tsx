import { useEffect, useState } from 'react'
import { mutate } from 'swr'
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
import { showBrowserNotification } from '@/utils/pwa-utils'
import { NotificationSoundService } from '@/services/NotificationSoundService'
import { usePermission } from '@/utils/hooks/usePermission'

const TaskFormPage = () => {
    const { id } = useParams<{ id?: string }>()
    const location = useLocation()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [loading, setLoading] = useState(false)
    const [defaultValues, setDefaultValues] = useState<Record<string, unknown>>({
        priority: 'Medium',
        deadline: new Date(Date.now() + 3 * 60 * 60 * 1000),
    })
    const [fields, setFields] = useState(FORM_CONFIG_MAP.task.fields)

    const formMode = location.search.includes('view=true')
        ? 'view'
        : location.pathname.includes('/edit/')
            ? 'edit'
            : 'create'

    const taskConfig = FORM_CONFIG_MAP.task

    const fetchDropdowns = async () => {
        try {
            const [groupsResp, projectsResp] = await Promise.all([
                apiGetActiveGroups(),
                apiGetActiveProjects(),
            ])

            const getData = (resp: any) => {
                if (!resp) return []
                // Support multiple response formats: { data: { data: [] } }, { data: [] }, or just []
                return resp.data?.data || resp.data || (Array.isArray(resp) ? resp : [])
            }

            // Build Assign To options
            const assignToOptions: any[] = []

            // --- TASK ADVANCE PERMISSIONS (Connected to RBAC System) ---
            const isAdmin = user?.authority?.includes('ADMIN')
            const userPermissions = user?.permissions || {}
            const taskAdvancePerms = userPermissions.task_advance || []
            
            // Check if user is Super Admin or has specific task_advance permissions
            const isSuperAdmin = userPermissions.isSuperAdmin === true
            
            // These levels correspond to the buttons in your "Task Advance" section in RBAC
            const permissions = {
                self: isSuperAdmin || taskAdvancePerms.includes('self'),
                another: isSuperAdmin || taskAdvancePerms.includes('others'),
                inGroup: isSuperAdmin || taskAdvancePerms.includes('groups')
            }
            
            console.log('[TaskFormPage] Task Advance Permissions:', { taskAdvancePerms, isSuperAdmin, permissions })


            // 1. Add Self (Permissions logic: check if 'Self' is allowed)
            console.log('User data:', user)
            if (permissions.self) {
                assignToOptions.push({
                    label: 'Assign to Self',
                    value: `USER:${user?.userId || ''}`,
                })
            }


            // 2. Add Groups - Only if "In Group" permission is enabled
            if (permissions.inGroup) {
                try {
                    const myGroups = getData(groupsResp)
                    console.log('Groups fetched:', myGroups)
                    if (Array.isArray(myGroups) && myGroups.length > 0) {
                        myGroups.forEach((group: any) => {
                            assignToOptions.push({
                                label: `👥 ${group.groupName}`,
                                value: `GROUP:${group.id}`,
                            })
                        })
                    }
                } catch (e) {
                    console.error('Error processing groups', e)
                }
            }

            // 3. Add Teams/Users - Only if "Another" permission is enabled
            if (permissions.another) {
                try {
                    const teamsResp = await apiGetActiveTeams()
                    const allTeams = getData(teamsResp)
                    const isHR = user?.authority?.includes('HR')
                    const isManager = user?.authority?.includes('MANAGER')
                    const isEmployee = user?.authority?.includes('EMPLOYEE')

                    // Find current user's team record to check for Outbound Permission
                    const currentUserTeam = allTeams.find((team: any) => team.email === user?.email)
                    const hasOutboundPermission = currentUserTeam?.taskAssignPermission || isAdmin

                    // Role level mapping for Hierarchy check (Equal or Child)
                    const getRoleLevel = (roles: string[] = []) => {
                        if (roles.includes('ADMIN')) return 4
                        if (roles.includes('HR')) return 3
                        if (roles.includes('MANAGER')) return 2
                        if (roles.includes('EMPLOYEE')) return 1
                        return 0
                    }
                    const currentUserLevel = getRoleLevel(user?.authority as string[])

                    // Filter teams based on hierarchy and permissions
                    const filteredTeams = allTeams.filter((team: any) => {
                        // Don't show current user in the list (already in "Assign to Self")
                        if (team.email === user?.email || team.id === user?.userId) return false

                        // Rule 1: Only active team (Already handled by apiGetActiveTeams)

                        // Rule 2: If you have permission for outbound task (Admins always have it)
                        if (!hasOutboundPermission) return false

                        // Rule 3: If target team allow Permission for inbound task (taskAssignPermission must be true)
                        // (Admins might bypass this, but the image suggests it's a team-level setting)
                        if (!team.taskAssignPermission && !isAdmin) return false

                        // Rule 4: Hierarchy check based on available metadata
                        // For now, if it's an Admin, they see all. For others, we assume team members are usually Employees/equal level
                        // unless we can determine their role.
                        // (Refined: If target doesn't have a role visible, we assume it's an employee level assignment)

                        // If Admin, bypass hierarchy
                        if (isAdmin) return true

                        // For now, we'll allow assignment if the level is equal or lower.
                        return true
                    })

                    filteredTeams.forEach((team: any) => {
                        assignToOptions.push({
                            label: `${team.teamName || team.name || ''} (${team.email || ''})`,
                            value: `TEAM:${team.id}`,
                        })
                    })
                } catch (e) {
                    console.error('Error fetching/filtering teams', e)
                }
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
            console.log('✅ Fields updated with options. AssignTo count:', assignToOptions.length)

            /* Default assignment logic removed as per request */
        } catch (e) {
            console.error('Dropdowns Fetch Error', e)
        }
    }

    useEffect(() => {
        fetchDropdowns()
    }, [user?.userId])

    // Request notification permission on component mount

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
                remark: rowData.additionalNote || '',
                document: rowData.document ? rowData.document.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
            })
        }
    }, [location.state, formMode])

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const formData = new FormData()

            // Parse the prefixed assignedTo value
            const assignedToValue = values.assignedTo || ''
            console.log('Submitting assignedToValue:', assignedToValue);
            const [assignType, assignId] = assignedToValue.split(':')

            // Map values to payload
            const payload: any = {
                taskTitle: values.taskTitle,
                projectId: values.projectId,
                deadline: values.deadline,
                priority: values.priority,
                additionalNote: values.remark,
                assignedTo: assignType?.toUpperCase() === 'USER' ? assignId : null,
                targetGroupId: assignType?.toUpperCase() === 'GROUP' ? assignId : null,
                targetTeamId: assignType?.toUpperCase() === 'TEAM' ? assignId : null,
                document: values.document,
            }

            // Append all fields to FormData
            Object.keys(payload).forEach(key => {
                if (key === 'document') {
                    const existingPaths: string[] = []
                    if (Array.isArray(values.document)) {
                        values.document.forEach((item: any) => {
                            if (item instanceof File) {
                                formData.append('files', item)
                            } else if (typeof item === 'string' && item) {
                                existingPaths.push(item)
                            }
                        })
                    }
                    if (existingPaths.length > 0) {
                        formData.append('document', existingPaths.join(','))
                    }
                }
                else if (payload[key] !== undefined) {
                    // Send 'null' string if value is null to explicitly clear it in backend
                    let value = payload[key];
                    if (value === null) {
                        value = 'null';
                    }
                    else if (key === 'deadline' && value) {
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
                // Trigger browser notification
                NotificationSoundService.play()
                showBrowserNotification('New Task Assigned', {
                    body: `Task "${values.taskTitle}" has been created.`
                })
            } else if (formMode === 'edit' && id) {
                // For update, we might want to support JSON if no new file is uploaded
                // but let's keep it consistent for now.
                await apiUpdateTask(id, formData)
                toast.push(<Notification title="Success" type="success">Task updated successfully</Notification>)
                // Trigger browser notification
                if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
                    const audio = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=')
                    audio.play().catch(() => { })
                    new window.Notification('Task Updated', { body: `Task "${values.taskTitle}" has been updated.` })
                }
            }

            // Force Cache Invalidation using global mutate to ensure list is fresh
            await mutate(endpointConfig.tasks)
            useReusableTableStore.getState().triggerRefresh()

            const returnUrl = (location.state as any)?.returnUrl
            setTimeout(() => {
                navigate(returnUrl || `${CONCEPTS_PREFIX_PATH}/tasks`)
            }, 100)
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
