import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type GroupStatus = 'Active' | 'Inactive'

export type Group = {
    id: string
    groupNo: string
    groupName: string
    groupCode: string
    clientGroupIds: string[]
    companyIds: string[]
    locationIds: string[]
    subLocationIds: string[]
    status: GroupStatus
    remark?: string
    createdAt: string
    updatedAt: string
    members?: Array<{
        id: string
        userId: string
        team: { id: string; teamName: string }
    }>
}

export type CreateGroupPayload = {
    groupNo?: string
    groupName: string
    groupCode?: string
    clientGroupIds?: string[]
    companyIds?: string[]
    locationIds?: string[]
    subLocationIds?: string[]
    teamMemberIds?: string[]
    status?: GroupStatus
    remark?: string
}

export type UpdateGroupPayload = Partial<CreateGroupPayload>

export type GroupListParams = {
    page?: number
    limit?: number
    search?: string
    status?: GroupStatus
    clientGroupIds?: string[]
    companyIds?: string[]
    locationIds?: string[]
    subLocationIds?: string[]
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

export type GroupListResponse = {
    data: Group[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

export type BulkCreateGroupPayload = {
    groups: CreateGroupPayload[]
}

export type BulkUpdateGroupPayload = {
    updates: Array<{ id: string } & UpdateGroupPayload>
}

export type BulkDeleteGroupPayload = {
    ids: string[]
}

export type BulkOperationResponse = {
    success: number
    failed: number
    results: any[]
    errors: any[]
}

export type GroupUploadResponse =
    | BulkOperationResponse
    | {
          isBackground: true
          message: string
          totalRecords?: number | null
      }

export type ChangeGroupStatusPayload = {
    status: GroupStatus
}

/* =========================================================
   GROUP APIs
========================================================= */

export const apiGetGroups = async (
    params?: any,
): Promise<GroupListResponse> => {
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
        mappedParams.groupName = mappedParams.name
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

    return ApiService.fetchDataWithAxios<GroupListResponse>({
        url: endpointConfig.groups,
        method: 'get',
        params: mappedParams,
    })
}

export const apiGetActiveGroups = async (): Promise<Group[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.groupsActive,
        method: 'get',
        params: { limit: 1000 },
    })
    return response.data || response // Fallback
}

export const apiGetMyGroups = async (): Promise<Group[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.groupsMyGroups,
        method: 'get',
    })
    return response.data || response
}

export const apiGetGroupById = async (
    id: string,
): Promise<Group> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.groups}/${id}`,
        method: 'get',
    })
    return response
}

export const apiCreateGroup = async (
    data: CreateGroupPayload,
): Promise<Group> => {
    return ApiService.fetchDataWithAxios<Group>({
        url: endpointConfig.groups,
        method: 'post',
        data,
    })
}

export const apiUpdateGroup = async (
    id: string,
    data: UpdateGroupPayload,
): Promise<Group> => {
    return ApiService.fetchDataWithAxios<Group>({
        url: `${endpointConfig.groups}/${id}`,
        method: 'put',
        data,
    })
}

export const apiDeleteGroup = async (id: string): Promise<void> => {
    return ApiService.fetchDataWithAxios({
        url: `${endpointConfig.groups}/${id}`,
        method: 'delete',
    })
}

export const apiChangeGroupStatus = async (
    id: string,
    data: ChangeGroupStatusPayload,
): Promise<Group> => {
    return ApiService.fetchDataWithAxios<Group>({
        url: `${endpointConfig.groups}/${id}/status`,
        method: 'patch',
        data,
    })
}

/* =========================================================
   BULK OPERATIONS
========================================================= */

export const apiBulkCreateGroups = async (
    data: BulkCreateGroupPayload,
): Promise<BulkOperationResponse> => {
    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.groupsBulkCreate,
        method: 'post',
        data,
    })
}

export const apiBulkUpdateGroups = async (
    data: BulkUpdateGroupPayload,
): Promise<BulkOperationResponse> => {
    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.groupsBulkUpdate,
        method: 'put',
        data,
    })
}

export const apiBulkDeleteGroups = async (
    data: BulkDeleteGroupPayload,
): Promise<BulkOperationResponse> => {
    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.groupsBulkDelete,
        method: 'post',
        data,
    })
}

/* =========================================================
   EXCEL UPLOAD
========================================================= */

export const apiUploadGroupsExcel = async (
    file: File,
): Promise<GroupUploadResponse> => {
    const formData = new FormData()
    formData.append('file', file)

    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.groupsUploadExcel,
        method: 'post',
        data: formData as any,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
}
export const apiDownloadGroups = async (params?: any): Promise<void> => {
    const mappedParams: any = { ...params }
    if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
    if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
    if (mappedParams.query) mappedParams.search = mappedParams.query

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.groupsExportExcel,
        method: 'get',
        params: mappedParams,
        responseType: 'blob',
    })

    const url = window.URL.createObjectURL(new Blob([response as any]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'internal_groups.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
