import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type IpAddressStatus = 'Active' | 'Inactive'

export type IpAddress = {
    id: string
    ipNo: string
    ipAddress: string
    ipAddressName: string
    clientGroupId?: string
    companyId?: string
    locationId?: string
    subLocationId?: string
    status: IpAddressStatus
    remark?: string
    createdAt: string
    updatedAt: string
    clientGroup?: { id: string; groupName: string; groupCode: string }
    company?: { id: string; companyName: string; companyCode: string }
    location?: { id: string; locationName: string; locationCode: string }
    subLocation?: { id: string; subLocationName: string; subLocationCode: string }
}

export type CreateIpAddressPayload = {
    ipNo?: string
    ipAddress: string
    ipAddressName: string
    clientGroupId?: string
    companyId?: string
    locationId?: string
    subLocationId?: string
    status?: IpAddressStatus
    remark?: string
}

export type UpdateIpAddressPayload = Partial<CreateIpAddressPayload>

export type IpAddressListParams = {
    page?: number
    limit?: number
    search?: string
    status?: IpAddressStatus
    clientGroupId?: string
    companyId?: string
    locationId?: string
    subLocationId?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

export type IpAddressListResponse = {
    data: IpAddress[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

export type BulkCreateIpAddressPayload = {
    ipAddresses: CreateIpAddressPayload[]
}

export type BulkUpdateIpAddressPayload = {
    updates: Array<{ id: string } & UpdateIpAddressPayload>
}

export type BulkDeleteIpAddressPayload = {
    ids: string[]
}

export type BulkOperationResponse = {
    success: number
    failed: number
    results: any[]
    errors: any[]
}

export type IpAddressUploadResponse =
    | BulkOperationResponse
    | {
          isBackground: true
          message: string
          totalRecords?: number | null
      }

export type ChangeIpAddressStatusPayload = {
    status: IpAddressStatus
}

/* =========================================================
   IP ADDRESS APIs
========================================================= */

export const apiGetIpAddresses = async (
    params?: any,
): Promise<IpAddressListResponse> => {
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
    if (mappedParams.ip) {
        mappedParams.ipAddress = mappedParams.ip
        delete mappedParams.ip
    }
    if (mappedParams.name) {
        mappedParams.ipAddressName = mappedParams.name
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

    return ApiService.fetchDataWithAxios<IpAddressListResponse>({
        url: endpointConfig.ipAddresses,
        method: 'get',
        params: mappedParams,
    })
}

export const apiGetActiveIpAddresses = async (): Promise<IpAddress[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.ipAddressesActive,
        method: 'get',
        params: { limit: 1000 },
    })
    return response.data || response
}

export const apiGetIpAddressById = async (
    id: string,
): Promise<IpAddress> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.ipAddresses}/${id}`,
        method: 'get',
    })
    return response
}

export const apiCreateIpAddress = async (
    data: CreateIpAddressPayload,
): Promise<IpAddress> => {
    return ApiService.fetchDataWithAxios<IpAddress>({
        url: endpointConfig.ipAddresses,
        method: 'post',
        data,
    })
}

export const apiUpdateIpAddress = async (
    id: string,
    data: UpdateIpAddressPayload,
): Promise<IpAddress> => {
    return ApiService.fetchDataWithAxios<IpAddress>({
        url: `${endpointConfig.ipAddresses}/${id}`,
        method: 'put',
        data,
    })
}

export const apiDeleteIpAddress = async (id: string): Promise<void> => {
    return ApiService.fetchDataWithAxios({
        url: `${endpointConfig.ipAddresses}/${id}`,
        method: 'delete',
    })
}

export const apiChangeIpAddressStatus = async (
    id: string,
    data: ChangeIpAddressStatusPayload,
): Promise<IpAddress> => {
    return ApiService.fetchDataWithAxios<IpAddress>({
        url: `${endpointConfig.ipAddresses}/${id}/status`,
        method: 'patch',
        data,
    })
}

/* =========================================================
   BULK OPERATIONS
========================================================= */

export const apiBulkCreateIpAddresses = async (
    data: BulkCreateIpAddressPayload,
): Promise<BulkOperationResponse> => {
    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.ipAddressesBulkCreate,
        method: 'post',
        data,
    })
}

export const apiBulkUpdateIpAddresses = async (
    data: BulkUpdateIpAddressPayload,
): Promise<BulkOperationResponse> => {
    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.ipAddressesBulkUpdate,
        method: 'put',
        data,
    })
}

export const apiBulkDeleteIpAddresses = async (
    data: BulkDeleteIpAddressPayload,
): Promise<BulkOperationResponse> => {
    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.ipAddressesBulkDelete,
        method: 'post',
        data,
    })
}

/* =========================================================
   EXCEL UPLOAD
========================================================= */

export const apiUploadIpAddressesExcel = async (
    file: File,
): Promise<IpAddressUploadResponse> => {
    const formData = new FormData()
    formData.append('file', file)

    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.ipAddressesUploadExcel,
        method: 'post',
        data: formData as any,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
}
export const apiDownloadIpAddresses = async (params?: any): Promise<void> => {
    const mappedParams: any = { ...params }
    if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
    if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
    if (mappedParams.query) mappedParams.search = mappedParams.query

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.ipAddressesExportExcel,
        method: 'get',
        params: mappedParams,
        responseType: 'blob',
    })

    const url = window.URL.createObjectURL(new Blob([response as any]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'ip_addresses.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
