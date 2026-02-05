import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

/* =========================================================
   Types - Client Group
========================================================= */

export type ClientGroupStatus = 'Active' | 'Inactive'

export type ClientGroup = {
    id: string
    groupNo: string
    groupName: string
    groupCode: string
    country: string
    status: ClientGroupStatus
    remark?: string
    createdAt: string
    updatedAt: string
}

export type CreateClientGroupPayload = {
    groupNo?: string
    groupName: string
    groupCode: string
    country: string
    status?: ClientGroupStatus
    remark?: string
}

export type UpdateClientGroupPayload = Partial<CreateClientGroupPayload>

export type ClientGroupListParams = {
    page?: number
    limit?: number
    search?: string
    status?: ClientGroupStatus
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

export type ClientGroupListResponse = {
    data: ClientGroup[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

export type BulkCreatePayload = {
    groups: CreateClientGroupPayload[]
}

export type BulkUpdatePayload = {
    groups: Array<{ id: string } & UpdateClientGroupPayload>
}

export type BulkDeletePayload = {
    ids: string[]
}

export type BulkOperationResponse = {
    success: number
    failed: number
    results: Array<{
        success: boolean
        data?: ClientGroup
        error?: string
    }>
}

export type ClientGroupUploadResponse =
    | BulkOperationResponse
    | {
          isBackground: true
          message: string
          totalRecords?: number | null
      }

export type ChangeStatusPayload = {
    status: ClientGroupStatus
}

/* =========================================================
   CLIENT GROUP APIs
========================================================= */

/**
 * Get all client groups (paginated, searchable, filterable)
 */
/* =========================================================
   CLIENT GROUP APIs
========================================================= */

/**
 * Get all client groups (paginated, searchable, filterable)
 */
export const apiGetClientGroups = async (
    params?: any,
): Promise<ClientGroupListResponse> => {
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

    // Standardize note/remark
    if (mappedParams.note) {
        mappedParams.remark = mappedParams.note
        delete mappedParams.note
    }

    // Convert arrays to comma-separated strings for backend compatibility
    Object.keys(mappedParams).forEach((key) => {
        if (Array.isArray(mappedParams[key])) {
            mappedParams[key] = mappedParams[key].join(',')
        }
    })

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientGroups,
        method: 'get',
        params: mappedParams,
    })
    return response
}

/**
 * Get active client groups only
 */
export const apiGetActiveClientGroups = async (): Promise<ClientGroup[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientGroupsActive,
        method: 'get',
        params: { limit: 1000 },
    })
    return response.data || response
}

/**
 * Get single client group by ID
 */
export const apiGetClientGroupById = async (
    id: string,
): Promise<ClientGroup> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientGroups}/${id}`,
        method: 'get',
    })
    return response
}

/**
 * Get single client group by code
 */
export const apiGetClientGroupByCode = async (
    code: string,
): Promise<ClientGroup> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientGroups}/by-code/${code}`,
        method: 'get',
    })
    return response
}

/**
 * Create new client group
 */
export const apiCreateClientGroup = async (
    data: CreateClientGroupPayload,
): Promise<ClientGroup> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientGroups,
        method: 'post',
        data,
    })
    return response
}

/**
 * Update existing client group
 */
export const apiUpdateClientGroup = async (
    id: string,
    data: UpdateClientGroupPayload,
): Promise<ClientGroup> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientGroups}/${id}`,
        method: 'put',
        data,
    })
    return response
}

/**
 * Delete client group (soft delete)
 */
export const apiDeleteClientGroup = async (id: string): Promise<void> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientGroups}/${id}`,
        method: 'delete',
    })
    return response
}

/**
 * Change client group status
 */
export const apiChangeClientGroupStatus = async (
    id: string,
    data: ChangeStatusPayload,
): Promise<ClientGroup> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientGroups}/${id}/status`,
        method: 'patch',
        data,
    })
    return response
}

/* =========================================================
   BULK OPERATIONS
========================================================= */

/**
 * Bulk create client groups
 */
export const apiBulkCreateClientGroups = async (
    data: BulkCreatePayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientGroupsBulkCreate,
        method: 'post',
        data,
    })
    return response
}

/**
 * Bulk update client groups
 */
export const apiBulkUpdateClientGroups = async (
    data: BulkUpdatePayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientGroupsBulkUpdate,
        method: 'put',
        data,
    })
    return response
}

/**
 * Bulk delete client groups
 */
export const apiBulkDeleteClientGroups = async (
    data: BulkDeletePayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientGroupsBulkDelete,
        method: 'post',
        data,
    })
    return response
}

/* =========================================================
   EXCEL UPLOAD
========================================================= */

/**
 * Upload Excel file to create multiple client groups
 */
export const apiUploadClientGroupsExcel = async (
    file: File,
): Promise<ClientGroupUploadResponse> => {
    const formData = new FormData()
    formData.append('file', file)

    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.clientGroupsUploadExcel,
        method: 'post',
        data: formData as any,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
}

export const apiDownloadClientGroups = async (params?: any): Promise<void> => {
    const mappedParams: any = { ...params }
    if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
    if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
    if (mappedParams.query) mappedParams.search = mappedParams.query

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientGroupsExportExcel,
        method: 'get',
        params: mappedParams,
        responseType: 'blob',
    })

    const url = window.URL.createObjectURL(new Blob([response as any]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'client_groups.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
