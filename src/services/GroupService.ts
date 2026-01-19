import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type GroupStatus = 'ACTIVE' | 'INACTIVE'

export type Group = {
    id: string
    groupNo: string
    groupName: string
    groupCode: string
    clientGroupId?: string
    companyId?: string
    locationId?: string
    subLocationId?: string
    status: GroupStatus
    remark?: string
    createdAt: string
    updatedAt: string
    clientGroup?: { id: string; groupName: string; groupCode: string }
    company?: { id: string; companyName: string; companyCode: string }
    location?: { id: string; locationName: string; locationCode: string }
    subLocation?: { id: string; subLocationName: string; subLocationCode: string }
}

export type CreateGroupPayload = {
    groupNo?: string
    groupName: string
    groupCode: string
    clientGroupId?: string
    companyId?: string
    locationId?: string
    subLocationId?: string
    status?: GroupStatus
    remark?: string
}

export type UpdateGroupPayload = Partial<CreateGroupPayload>

export type GroupListParams = {
    page?: number
    limit?: number
    search?: string
    status?: GroupStatus
    clientGroupId?: string
    companyId?: string
    locationId?: string
    subLocationId?: string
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

export type ChangeGroupStatusPayload = {
    status: GroupStatus
}

/* =========================================================
   GROUP APIs
========================================================= */

export const apiGetGroups = async (
    params?: any,
): Promise<GroupListResponse> => {
    return ApiService.fetchDataWithAxios<GroupListResponse>({
        url: endpointConfig.groups,
        method: 'get',
        params,
    })
}

export const apiGetActiveGroups = async (): Promise<Group[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.groupsActive,
        method: 'get',
        params: { limit: 1000 },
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
): Promise<BulkOperationResponse> => {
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
