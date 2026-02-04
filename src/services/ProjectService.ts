import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type ProjectStatus = 'Active' | 'Inactive' | 'Completed' | 'On_Hold'
export type ProjectPriority = 'Low' | 'Medium' | 'High' | 'Critical'

export type Project = {
    id: string
    projectNo: string
    projectName: string
    subLocationId: string
    deadline?: string
    priority: ProjectPriority
    status: ProjectStatus
    remark?: string
    createdAt: string
    updatedAt: string
    subLocation?: {
        id: string
        locationId: string
        subLocationName: string
        subLocationCode: string
        location?: {
            id: string
            companyId: string
            locationName: string
            company?: {
                id: string
                groupId: string
                companyName: string
                group?: {
                    id: string
                    groupName: string
                }
            }
        }
    }
}

export type CreateProjectPayload = {
    projectNo?: string
    projectName: string
    subLocationId: string
    deadline?: string
    priority?: ProjectPriority
    status?: ProjectStatus
    remark?: string
}

export type UpdateProjectPayload = Partial<CreateProjectPayload>

export type ProjectListParams = {
    page?: number
    limit?: number
    search?: string
    status?: ProjectStatus
    priority?: ProjectPriority
    subLocationId?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

export type ProjectListResponse = {
    data: Project[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

export type BulkCreateProjectPayload = {
    projects: CreateProjectPayload[]
}

export type BulkUpdateProjectPayload = {
    updates: Array<{ id: string } & UpdateProjectPayload>
}

export type BulkDeleteProjectPayload = {
    ids: string[]
}

export type BulkOperationResponse = {
    success: number
    failed: number
    results: any[]
    errors: any[]
}

export type ProjectUploadResponse =
    | BulkOperationResponse
    | {
          isBackground: true
          message: string
          totalRecords?: number | null
      }

export type ChangeProjectStatusPayload = {
    status: ProjectStatus
}

/* =========================================================
   PROJECT APIs
========================================================= */

/* =========================================================
   PROJECT APIs
========================================================= */

export const apiGetProjects = async (
    params?: any,
): Promise<ProjectListResponse> => {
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

    // Filter Mapping
    if (mappedParams.clientGroup) {
        mappedParams.clientGroupId = mappedParams.clientGroup
        delete mappedParams.clientGroup
    }
    if (mappedParams.company) {
        mappedParams.companyId = mappedParams.company
        delete mappedParams.company
    }
    if (mappedParams.location) {
        mappedParams.locationId = mappedParams.location
        delete mappedParams.location
    }
    if (mappedParams.sublocation) {
        mappedParams.subLocationId = mappedParams.sublocation
        delete mappedParams.sublocation
    }
    if (mappedParams.name) {
        mappedParams.projectName = mappedParams.name
        delete mappedParams.name
    }
    if (mappedParams.note) {
        mappedParams.remark = mappedParams.note
        delete mappedParams.note
    }

    // Convert arrays to comma-separated strings
    Object.keys(mappedParams).forEach((key) => {
        if (Array.isArray(mappedParams[key])) {
            mappedParams[key] = mappedParams[key].join(',')
        }
    })

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.projects,
        method: 'get',
        params: mappedParams,
    })
    return response
}

export const apiGetActiveProjects = async (): Promise<Project[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.projectsActive,
        method: 'get',
        params: { limit: 1000 },
    })
    return response.data || response
}

export const apiGetProjectById = async (
    id: string,
): Promise<Project> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.projects}/${id}`,
        method: 'get',
    })
    return response
}

export const apiCreateProject = async (
    data: CreateProjectPayload,
): Promise<Project> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.projects,
        method: 'post',
        data,
    })
    return response
}

export const apiUpdateProject = async (
    id: string,
    data: UpdateProjectPayload,
): Promise<Project> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.projects}/${id}`,
        method: 'put',
        data,
    })
    return response
}

export const apiDeleteProject = async (id: string): Promise<void> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.projects}/${id}`,
        method: 'delete',
    })
    return response
}

export const apiChangeProjectStatus = async (
    id: string,
    data: ChangeProjectStatusPayload,
): Promise<Project> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.projects}/${id}/status`,
        method: 'patch',
        data,
    })
    return response
}

/* =========================================================
   BULK OPERATIONS
========================================================= */

export const apiBulkCreateProjects = async (
    data: BulkCreateProjectPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.projectsBulkCreate,
        method: 'post',
        data,
    })
    return response
}

export const apiBulkUpdateProjects = async (
    data: BulkUpdateProjectPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.projectsBulkUpdate,
        method: 'put',
        data,
    })
    return response
}

export const apiBulkDeleteProjects = async (
    data: BulkDeleteProjectPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.projectsBulkDelete,
        method: 'post',
        data,
    })
    return response
}

/* =========================================================
   EXCEL UPLOAD
========================================================= */

export const apiUploadProjectsExcel = async (
    file: File,
): Promise<ProjectUploadResponse> => {
    const formData = new FormData()
    formData.append('file', file)

    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.projectsUploadExcel,
        method: 'post',
        data: formData as any,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
}

export const apiGetProjectTasks = async (
    params?: any,
): Promise<any> => {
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

    // Filter Mapping
    if (mappedParams.project) {
        mappedParams.projectId = mappedParams.project
        delete mappedParams.project
    }
    if (mappedParams.assignedTo) {
        mappedParams.assignedToId = mappedParams.assignedTo
        delete mappedParams.assignedTo
    }
    if (mappedParams.taskStatus) {
        mappedParams.status = mappedParams.taskStatus
        delete mappedParams.taskStatus
    }

    // Convert arrays to comma-separated strings
    Object.keys(mappedParams).forEach((key) => {
        if (Array.isArray(mappedParams[key])) {
            mappedParams[key] = mappedParams[key].join(',')
        }
    })

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.projectsTasks,
        method: 'get',
        params: mappedParams,
    })
    return response
}

export const apiDownloadProjects = async (params?: any): Promise<void> => {
    const mappedParams: any = { ...params }
    if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
    if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
    if (mappedParams.query) mappedParams.search = mappedParams.query

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.projectsExportExcel,
        method: 'get',
        params: mappedParams,
        responseType: 'blob',
    })

    const url = window.URL.createObjectURL(new Blob([response as any]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'projects.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
