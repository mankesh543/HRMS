import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type SubLocationStatus = 'Active' | 'Inactive'

export type SubLocation = {
    id: string
    subLocationNo: string
    subLocationName: string
    subLocationCode: string
    companyId: string
    locationId: string
    address?: string
    status: SubLocationStatus
    remark?: string
    createdAt: string
    updatedAt: string
    location?: {
        id: string
        companyId: string
        locationName: string
        locationCode: string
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

export type CreateSubLocationPayload = {
    subLocationNo?: string
    subLocationName: string
    subLocationCode: string
    companyId: string
    locationId: string
    address?: string
    status?: SubLocationStatus
    remark?: string
}

export type UpdateSubLocationPayload = Partial<CreateSubLocationPayload>

export type SubLocationListParams = {
    page?: number
    limit?: number
    search?: string
    status?: SubLocationStatus
    companyId?: string
    locationId?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
    groupName?: string
    companyName?: string
    locationName?: string
    subLocationName?: string
    subLocationNo?: string
    subLocationCode?: string
    address?: string
    remark?: string
}

export type SubLocationListResponse = {
    data: SubLocation[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

export type BulkCreateSubLocationPayload = {
    subLocations: CreateSubLocationPayload[]
}

export type BulkUpdateSubLocationPayload = {
    updates: Array<{ id: string } & UpdateSubLocationPayload>
}

export type BulkDeleteSubLocationPayload = {
    ids: string[]
}

export type BulkOperationResponse = {
    success: number
    failed: number
    results: any[]
    errors: any[]
}

export type SubLocationUploadResponse =
    | BulkOperationResponse
    | {
          isBackground: true
          message: string
          totalRecords?: number | null
      }

export type ChangeSubLocationStatusPayload = {
    status: SubLocationStatus
}

/* =========================================================
   SUB LOCATION APIs
========================================================= */

/* =========================================================
   SUB LOCATION APIs
========================================================= */

export const apiGetSubLocations = async (
    params?: any,
): Promise<SubLocationListResponse> => {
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
    if (mappedParams.location) {
        mappedParams.locationId = mappedParams.location
        delete mappedParams.location
    }
    if (mappedParams.company) {
        mappedParams.companyId = mappedParams.company
        delete mappedParams.company
    }
    if (mappedParams.clientGroup) {
        mappedParams.clientGroupId = mappedParams.clientGroup
        delete mappedParams.clientGroup
    }
    if (mappedParams.name) {
        mappedParams.subLocationName = mappedParams.name
        delete mappedParams.name
    }
    if (mappedParams.code) {
        mappedParams.subLocationCode = mappedParams.code
        delete mappedParams.code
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
        url: endpointConfig.subLocations,
        method: 'get',
        params: mappedParams,
    })
    return response
}

export const apiGetActiveSubLocations = async (params?: any): Promise<SubLocation[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.subLocationsActive,
        method: 'get',
        params: { ...params, limit: 1000 },
    })
    return response.data || response
}

export const apiGetSubLocationById = async (
    id: string,
): Promise<SubLocation> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.subLocations}/${id}`,
        method: 'get',
    })
    return response
}

export const apiCreateSubLocation = async (
    data: CreateSubLocationPayload,
): Promise<SubLocation> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.subLocations,
        method: 'post',
        data,
    })
    return response
}

export const apiUpdateSubLocation = async (
    id: string,
    data: UpdateSubLocationPayload,
): Promise<SubLocation> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.subLocations}/${id}`,
        method: 'put',
        data,
    })
    return response
}

export const apiDeleteSubLocation = async (id: string): Promise<void> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.subLocations}/${id}`,
        method: 'delete',
    })
    return response
}

export const apiChangeSubLocationStatus = async (
    id: string,
    data: ChangeSubLocationStatusPayload,
): Promise<SubLocation> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.subLocations}/${id}/status`,
        method: 'patch',
        data,
    })
    return response
}

/* =========================================================
   BULK OPERATIONS
========================================================= */

export const apiBulkCreateSubLocations = async (
    data: BulkCreateSubLocationPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.subLocationsBulkCreate,
        method: 'post',
        data,
    })
    return response
}

export const apiBulkUpdateSubLocations = async (
    data: BulkUpdateSubLocationPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.subLocationsBulkUpdate,
        method: 'put',
        data,
    })
    return response
}

export const apiBulkDeleteSubLocations = async (
    data: BulkDeleteSubLocationPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.subLocationsBulkDelete,
        method: 'post',
        data,
    })
    return response
}

/* =========================================================
   EXCEL UPLOAD
========================================================= */

export const apiUploadSubLocationsExcel = async (
    file: File,
): Promise<SubLocationUploadResponse> => {
    const formData = new FormData()
    formData.append('file', file)

    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.subLocationsUploadExcel,
        method: 'post',
        data: formData as any,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
}
export const apiDownloadSubLocations = async (params?: any): Promise<void> => {
    const mappedParams: any = { ...params }
    if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
    if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
    if (mappedParams.query) mappedParams.search = mappedParams.query

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.subLocationsExportExcel,
        method: 'get',
        params: mappedParams,
        responseType: 'blob',
    })

    const url = window.URL.createObjectURL(new Blob([response as any]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'sub_locations.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
