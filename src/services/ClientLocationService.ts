import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type LocationStatus = 'Active' | 'Inactive'

export type ClientLocation = {
    id: string
    locationNo: string
    locationName: string
    locationCode: string
    companyId: string
    address?: string
    status: LocationStatus
    remark?: string
    createdAt: string
    updatedAt: string
    company?: {
        id: string
        groupId: string
        companyName: string
        companyCode: string
    }
}

export type CreateClientLocationPayload = {
    locationNo?: string
    locationName: string
    locationCode: string
    companyId: string
    address?: string
    status?: LocationStatus
    remark?: string
}

export type UpdateClientLocationPayload = Partial<CreateClientLocationPayload>

export type ClientLocationListParams = {
    page?: number
    limit?: number
    search?: string
    status?: LocationStatus
    companyId?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

export type ClientLocationListResponse = {
    data: ClientLocation[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

export type BulkCreateLocationPayload = {
    locations: CreateClientLocationPayload[]
}

export type BulkUpdateLocationPayload = {
    updates: Array<{ id: string } & UpdateClientLocationPayload>
}

export type BulkDeleteLocationPayload = {
    ids: string[]
}

export type BulkOperationResponse = {
    success: number
    failed: number
    results: any[]
    errors: any[]
}

export type ClientLocationUploadResponse =
    | BulkOperationResponse
    | {
          isBackground: true
          message: string
          totalRecords?: number | null
      }

export type ChangeLocationStatusPayload = {
    status: LocationStatus
}

/* =========================================================
   CLIENT LOCATION APIs
========================================================= */

/* =========================================================
   CLIENT LOCATION APIs
========================================================= */

export const apiGetClientLocations = async (
    params?: any,
): Promise<ClientLocationListResponse> => {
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
    if (mappedParams.company) {
        mappedParams.companyId = mappedParams.company
        delete mappedParams.company
    }
    if (mappedParams.name) {
        mappedParams.locationName = mappedParams.name
        delete mappedParams.name
    }
    if (mappedParams.code) {
        mappedParams.locationCode = mappedParams.code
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
        url: endpointConfig.clientLocations,
        method: 'get',
        params: mappedParams,
    })
    return response
}

export const apiGetActiveClientLocations = async (): Promise<ClientLocation[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientLocationsActive,
        method: 'get',
        params: { limit: 1000 },
    })
    return response.data || response
}

export const apiGetClientLocationById = async (
    id: string,
): Promise<ClientLocation> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientLocations}/${id}`,
        method: 'get',
    })
    return response
}

export const apiCreateClientLocation = async (
    data: CreateClientLocationPayload,
): Promise<ClientLocation> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientLocations,
        method: 'post',
        data,
    })
    return response
}

export const apiUpdateClientLocation = async (
    id: string,
    data: UpdateClientLocationPayload,
): Promise<ClientLocation> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientLocations}/${id}`,
        method: 'put',
        data,
    })
    return response
}

export const apiDeleteClientLocation = async (id: string): Promise<void> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientLocations}/${id}`,
        method: 'delete',
    })
    return response
}

export const apiChangeClientLocationStatus = async (
    id: string,
    data: ChangeLocationStatusPayload,
): Promise<ClientLocation> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientLocations}/${id}/status`,
        method: 'patch',
        data,
    })
    return response
}

/* =========================================================
   BULK OPERATIONS
========================================================= */

export const apiBulkCreateClientLocations = async (
    data: BulkCreateLocationPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientLocationsBulkCreate,
        method: 'post',
        data,
    })
    return response
}

export const apiBulkUpdateClientLocations = async (
    data: BulkUpdateLocationPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientLocationsBulkUpdate,
        method: 'put',
        data,
    })
    return response
}

export const apiBulkDeleteClientLocations = async (
    data: BulkDeleteLocationPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientLocationsBulkDelete,
        method: 'post',
        data,
    })
    return response
}

/* =========================================================
   EXCEL UPLOAD
========================================================= */

export const apiUploadClientLocationsExcel = async (
    file: File,
): Promise<ClientLocationUploadResponse> => {
    const formData = new FormData()
    formData.append('file', file)

    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.clientLocationsUploadExcel,
        method: 'post',
        data: formData as any,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
}
export const apiDownloadClientLocations = async (params?: any): Promise<void> => {
    const mappedParams: any = { ...params }
    if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
    if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
    if (mappedParams.query) mappedParams.search = mappedParams.query

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientLocationsExportExcel,
        method: 'get',
        params: mappedParams,
        responseType: 'blob',
    })

    const url = window.URL.createObjectURL(new Blob([response as any]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'client_locations.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
