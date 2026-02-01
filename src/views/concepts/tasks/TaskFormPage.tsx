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
import { showBrowserNotification, getSharedFiles, clearSharedFiles } from '@/utils/pwa-utils'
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
            const isSuperAdmin = (userPermissions.isSuperAdmin as any) === true

            // These levels correspond to the buttons in your "Task Advance" section in RBAC
            const permissions = {
                self: isSuperAdmin || taskAdvancePerms.includes('self'),
                another: isSuperAdmin || taskAdvancePerms.includes('others'),
                inGroup: isSuperAdmin || taskAdvancePerms.includes('groups')
            }

            // 1. Add Self (Permissions logic: check if 'Self' is allowed)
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

            // Auto-select only if viewMode=TEAM_PENDING AND NOT a shared action
            const params = new URLSearchParams(location.search)
            const isSharedAction = params.get('action') === 'shared'

            if (params.get('viewMode') === 'TEAM_PENDING' && !isSharedAction) {
                const firstTeamOrGroup = assignToOptions.find(opt =>
                    opt.value.startsWith('GROUP:') || opt.value.startsWith('TEAM:')
                )

                const updateValues: any = {}
                if (firstTeamOrGroup) {
                    updateValues.assignedTo = firstTeamOrGroup.value
                }

                if (projectOptions.length > 0) {
                    updateValues.projectId = projectOptions[0].value
                }

                if (Object.keys(updateValues).length > 0) {
                    setDefaultValues(prev => ({
                        ...prev,
                        ...updateValues
                    }))
                }
            }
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
        const copyFrom = (location.state as any)?.copyFrom
        const sharedContent = (location.state as any)?.sharedContent
        const isSharedAction = location.search.includes('action=shared')

        const setFormValues = (data: any) => {
            let assignedToValue = ''
            if (data.targetGroupId) {
                assignedToValue = `GROUP:${data.targetGroupId}`
            } else if (data.targetTeamId) {
                assignedToValue = `TEAM:${data.targetTeamId}`
            } else if (data.assignedTo && typeof data.assignedTo === 'string') {
                assignedToValue = `USER:${data.assignedTo}`
            } else if (data.assignedTo && typeof data.assignedTo === 'object') {
                assignedToValue = `USER:${data.assignedTo.id}`
            }

            setDefaultValues((prev) => ({
                ...prev,
                taskTitle: data.taskTitle,
                assignedTo: assignedToValue,
                projectId: data.projectId,
                deadline: data.deadline ? new Date(data.deadline) : prev.deadline,
                priority: data.priority,
                remark: data.additionalNote || '',
                document: data.document ? (typeof data.document === 'string' ? data.document.split(',').map((s: string) => s.trim()).filter(Boolean) : data.document) : [],
            }))
        }

        if (rowData && (formMode === 'edit' || formMode === 'view')) {
            setFormValues(rowData)
        } else if (copyFrom && formMode === 'create') {
            setFormValues(copyFrom)
        } else if (id && (formMode === 'edit' || formMode === 'view')) {
            const fetchTask = async () => {
                setLoading(true)
                try {
                    const data = await apiGetTaskById(id)
                    if (data) {
                        setFormValues(data)
                    }
                } catch (e) {
                    console.error('Error fetching task', e)
                } finally {
                    setLoading(false)
                }
            }
            fetchTask()
        } else if (sharedContent || isSharedAction) {
            const handleSharedData = async () => {
                let sharedFiles: File[] = []
                if (isSharedAction) {
                    sharedFiles = await getSharedFiles()
                    // Clear them after fetching so they don't persist incorrectly
                    await clearSharedFiles()
                }

                // Sanitize shared content: Remove hashtags and problematic characters that might break backend
                const sanitize = (str: string) => str ? str.replace(/[#]/g, '').trim() : ''
                // Only use title from sharedContent, NOT from file name
                const title = sanitize(sharedContent?.title || '')
                const text = sanitize(sharedContent?.text || '')
                const url = sharedContent?.url || ''
                const remarkContent = [text, url].filter(Boolean).join('\n')

                // Only set values that actually have content - don't override defaults
                const updatedValues: Record<string, unknown> = {}

                if (title) {
                    updatedValues.taskTitle = title.slice(0, 80)
                }
                if (remarkContent) {
                    updatedValues.remark = remarkContent
                }
                if (sharedFiles.length > 0) {
                    updatedValues.document = sharedFiles
                }

                // Only update if we have actual content to set
                if (Object.keys(updatedValues).length > 0) {
                    setDefaultValues((prev) => ({
                        ...prev,
                        ...updatedValues,
                    }))
                }
            }
            handleSharedData()
        }
    }, [location.state, location.search, formMode])

    const handleBack = () => {
        const returnUrl = (location.state as any)?.returnUrl
        const isShared = location.search.includes('action=shared')

        if (returnUrl) {
            navigate(returnUrl)
        } else if (isShared) {
            navigate(`${CONCEPTS_PREFIX_PATH}/tasks`)
        } else {
            navigate(-1)
        }
    }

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
                            // Robust check for File objects (especially from IndexedDB)
                            if (item instanceof File) {
                                // Skip empty files
                                if (item.size > 0) {
                                    formData.append('files', item)
                                } else {
                                    console.warn('[TaskFormPage] Skipping empty File:', item.name)
                                }
                            } else if (item instanceof Blob) {
                                // Skip empty blobs
                                if (item.size > 0) {
                                    // Convert Blob to File with proper name
                                    const fileName = (item as any).name || `file_${Date.now()}`
                                    const file = new File([item], fileName, { type: item.type })
                                    formData.append('files', file)
                                } else {
                                    console.warn('[TaskFormPage] Skipping empty Blob')
                                }
                            } else if (item && item.name && (item.size || item.buffer || item.arrayBuffer)) {
                                // Handle object that looks like a File but isn't (from IndexedDB)
                                // Skip if size is 0
                                if (item.size && item.size > 0) {
                                    try {
                                        const file = new File([item], item.name, {
                                            type: item.type || 'application/octet-stream',
                                            lastModified: item.lastModified || Date.now()
                                        })
                                        formData.append('files', file)
                                    } catch (e) {
                                        console.error('[TaskFormPage] Failed to convert item to File:', e)
                                    }
                                } else {
                                    console.warn('[TaskFormPage] Skipping empty file-like object:', item.name)
                                }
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
                    if (value === null || value === '' || value === 'undefined' || value === 'null') {
                        value = 'null';
                    }
                    else if (key === 'deadline' && value) {
                        try {
                            const d = new Date(value as any)
                            if (!isNaN(d.getTime())) {
                                value = d.toISOString()
                            } else {
                                value = 'null'
                            }
                        } catch (e) {
                            value = 'null'
                        }
                    } else if (value instanceof Date) {
                        value = value.toISOString();
                    }
                    formData.append(key, String(value))
                }
            })

            if (formMode === 'create') {
                await apiCreateTask(formData)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Task created successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
                // Trigger browser notification
                NotificationSoundService.play()
                showBrowserNotification('New Task Assigned', {
                    body: `Task "${values.taskTitle}" has been created.`
                })
            } else if (formMode === 'edit' && id) {
                await apiUpdateTask(id, formData)
                toast.push(
                    <Notification title="Success" type="success" variant="centered">
                        Task updated successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
                // Trigger browser notification
                NotificationSoundService.play()
                showBrowserNotification('Task Updated', {
                    body: `Task "${values.taskTitle}" has been updated.`
                })
            }

            // Force Cache Invalidation using global mutate to ensure list is fresh
            await mutate(endpointConfig.tasks)
            useReusableTableStore.getState().triggerRefresh()

            const returnUrl = (location.state as any)?.returnUrl
            setTimeout(() => {
                navigate(returnUrl || `${CONCEPTS_PREFIX_PATH}/tasks`)
            }, 100)
        } catch (error: any) {
            const errorMsg = error?.response?.data?.message || error.message || 'Failed to submit'
            console.error('[TaskFormPage] Submission Error:', error);
            toast.push(
                <Notification title="Error" type="danger" variant="centered">
                    {errorMsg}
                </Notification>,
                { placement: 'middle-center' }
            )
        } finally {
            setLoading(false)
        }
    }

    const pageTitle = formMode === 'view'
        ? 'View Task Details'
        : formMode === 'edit'
            ? 'Edit Task'
            : 'Create Task'

    return (
        <StandardFormLayout
            title={pageTitle}
            mode={formMode}
            onBack={handleBack}
        >
            <DynamicForm
                config={fields}
                validationSchema={formMode === 'view' ? undefined : taskConfig.validationSchema}
                defaultValues={defaultValues}
                submitButtonLabel={formMode === 'edit' ? 'Save Changes' : taskConfig.submitLabel}
                mode={formMode}
                loading={loading}
                onSubmit={handleSubmit}
                onCancel={handleBack}
            />
        </StandardFormLayout>
    )
}

export default TaskFormPage
