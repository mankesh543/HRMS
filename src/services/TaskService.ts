import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type TaskStatus = 'Pending' | 'Review Pending' | 'Completed'

export type Task = {
    id: string
    taskNo: string
    taskTitle: string
    priority?: string
    taskStatus: TaskStatus
    additionalNote?: string
    deadline?: string
    document?: string
    projectId?: string
    project?: {
        projectName: string
    }
    assignedTo?: string
    assignee?: {
        id?: string
        teamName: string
        email?: string
        userName?: string
    }
    targetGroupId?: string
    targetGroup?: {
        groupName: string
        groupCode?: string
    }
    targetTeamId?: string
    targetTeam?: {
        teamName: string
        email?: string
    }
    createdBy?: string
    creator?: {
        teamName?: string
        userName?: string
        email?: string
    }
    createdTime: string
    editTime?: string[]
    remarkChat?: string
}

export type CreateTaskPayload = {
    taskTitle: string
    priority?: string
    taskStatus?: TaskStatus
    additionalNote?: string
    deadline?: string
    projectId?: string
    assignedTo?: string
    targetGroupId?: string
}

export type UpdateTaskPayload = Partial<CreateTaskPayload> & {
    workingBy?: string
    remarkChat?: string
}

export enum TaskViewMode {
    ALL = 'ALL',
    MY_PENDING = 'MY_PENDING',
    MY_COMPLETED = 'MY_COMPLETED',
    TEAM_PENDING = 'TEAM_PENDING',
    TEAM_COMPLETED = 'TEAM_COMPLETED',
    REVIEW_PENDING_BY_ME = 'REVIEW_PENDING_BY_ME',
    REVIEW_PENDING_BY_TEAM = 'REVIEW_PENDING_BY_TEAM',
}

export type TaskListResponse = {
    data: Task[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

export const apiGetTasks = async (params?: any): Promise<TaskListResponse> => {
    const mappedParams: any = { ...params }

    if ('pageIndex' in mappedParams) {
        if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
        delete mappedParams.pageIndex
    }
    if ('pageSize' in mappedParams) {
        if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
        delete mappedParams.pageSize
    }
    if ('query' in mappedParams) {
        if (mappedParams.query) mappedParams.search = mappedParams.query
        delete mappedParams.query
    }
    if ('sort' in mappedParams) {
        if (mappedParams.sort && mappedParams.sort.key) {
            mappedParams.sortBy = mappedParams.sort.key
            mappedParams.sortOrder = mappedParams.sort.order
        }
        delete mappedParams.sort
    }

    if (mappedParams.taskStatus && Array.isArray(mappedParams.taskStatus)) {
        mappedParams.taskStatus = mappedParams.taskStatus.join(',')
    }
    if (mappedParams.priority && Array.isArray(mappedParams.priority)) {
        mappedParams.priority = mappedParams.priority.join(',')
    }

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.tasks,
        method: 'get',
        params: mappedParams,
    })
    return response as TaskListResponse
}

export const apiGetTaskById = async (id: string): Promise<Task> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.tasks}/${id}`,
        method: 'get',
    })
    return (response?.data || response) as Task
}

export const apiCreateTask = async (data: CreateTaskPayload | FormData): Promise<Task> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.tasks,
        method: 'post',
        data,
    })
    return (response?.data || response) as Task
}

export const apiUpdateTask = async (id: string, data: UpdateTaskPayload | FormData): Promise<Task> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.tasks}/${id}`,
        method: 'patch',
        data,
    })
    return (response?.data || response) as Task
}

export const apiDeleteTask = async (id: string): Promise<void> => {
    await ApiService.fetchDataWithAxios<void>({
        url: `${endpointConfig.tasks}/${id}`,
        method: 'delete',
    })
}

export const apiSubmitForReview = async (id: string, remark: string, files?: File[]): Promise<Task> => {
    const formData = new FormData()
    formData.append('remark', remark)
    if (files && files.length > 0) {
        files.forEach((file) => {
            formData.append('attachments', file)
        })
    }

    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.tasks}/${id}/submit-review`,
        method: 'patch',
        data: formData,
    })
    return (response?.data || response) as Task
}

export const apiFinalizeComplete = async (id: string, remark: string, files?: File[]): Promise<Task> => {
    const formData = new FormData()
    formData.append('remark', remark)
    if (files && files.length > 0) {
        files.forEach((file) => {
            formData.append('attachments', file)
        })
    }

    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.tasks}/${id}/finalize-complete`,
        method: 'patch',
        data: formData,
    })
    return (response?.data || response) as Task
}

export const apiSendReminder = async (id: string): Promise<{ message: string }> => {
    const response = await ApiService.fetchDataWithAxios<{ message: string }>({
        url: `${endpointConfig.tasks}/${id}/reminder`,
        method: 'patch',
    })
    return response
}

export const apiRejectTask = async (id: string, remark: string, files?: File[]): Promise<Task> => {
    const formData = new FormData()
    formData.append('remark', remark)
    if (files && files.length > 0) {
        files.forEach((file) => {
            formData.append('attachments', file)
        })
    }

    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.tasks}/${id}/reject`,
        method: 'patch',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
    return (response?.data || response) as Task
}

export const apiRevertToPending = async (id: string): Promise<Task> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.tasks}/${id}/revert-to-pending`,
        method: 'patch',
    })
    return (response?.data || response) as Task
}

export async function apiGetPendingAcceptances<T>() {
    return ApiService.fetchDataWithAxios<T>({
        url: '/tasks/acceptances/pending',
        method: 'get'
    })
}

export const apiUpdateTaskAcceptanceStatus = async (id: string, status: string): Promise<any> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `/tasks/acceptances/${id}`,
        method: 'patch',
        data: { status }
    })
    return response
}

// =========================================================
// VIEW MODE SPECIFIC WRAPPERS
// These functions wrap apiGetTasks with the correct viewMode
// =========================================================

export const apiGetMyPendingTasks = async (params?: any): Promise<TaskListResponse> => {
    return apiGetTasks({ ...params, viewMode: TaskViewMode.MY_PENDING })
}

export const apiGetTeamPendingTasks = async (params?: any): Promise<TaskListResponse> => {
    return apiGetTasks({ ...params, viewMode: TaskViewMode.TEAM_PENDING })
}

export const apiGetReviewPendingByMeTasks = async (params?: any): Promise<TaskListResponse> => {
    return apiGetTasks({ ...params, viewMode: TaskViewMode.REVIEW_PENDING_BY_ME })
}

export const apiGetReviewPendingByTeamTasks = async (params?: any): Promise<TaskListResponse> => {
    return apiGetTasks({ ...params, viewMode: TaskViewMode.REVIEW_PENDING_BY_TEAM })
}

export const apiGetMyCompletedTasks = async (params?: any): Promise<TaskListResponse> => {
    return apiGetTasks({ ...params, viewMode: TaskViewMode.MY_COMPLETED })
}

export const apiGetTeamCompletedTasks = async (params?: any): Promise<TaskListResponse> => {
    return apiGetTasks({ ...params, viewMode: TaskViewMode.TEAM_COMPLETED })
}

export const apiDownloadTasks = async (params?: any): Promise<void> => {
    const mappedParams: any = { ...params }
    if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
    if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
    if (mappedParams.query) mappedParams.search = mappedParams.query

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.tasksExportExcel,
        method: 'get',
        params: mappedParams,
        responseType: 'blob',
    })

    const url = window.URL.createObjectURL(new Blob([response as any]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'tasks.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
