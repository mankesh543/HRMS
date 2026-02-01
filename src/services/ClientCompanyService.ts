import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type CompanyStatus = 'Active' | 'Inactive'

export type ClientCompany = {
    id: string
    companyNo: string
    companyName: string
    companyCode: string
    groupId: string
    address?: string
    status: CompanyStatus
    remark?: string
    createdAt: string
    updatedAt: string
    clientGroup?: {
        id: string
        groupName: string
        groupCode: string
    }
}

export type CreateClientCompanyPayload = {
    companyNo?: string
    companyName: string
    companyCode: string
    groupId: string
    address?: string
    status?: CompanyStatus
    remark?: string
}

export type UpdateClientCompanyPayload = Partial<CreateClientCompanyPayload>

export type ClientCompanyListParams = {
    page?: number
    limit?: number
    search?: string
    status?: CompanyStatus
    groupId?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

export type ClientCompanyListResponse = {
    data: ClientCompany[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

export type BulkCreateCompanyPayload = {
    companies: CreateClientCompanyPayload[]
}

export type BulkUpdateCompanyPayload = {
    updates: Array<{ id: string } & UpdateClientCompanyPayload>
}

export type BulkDeleteCompanyPayload = {
    ids: string[]
}

export type BulkOperationResponse = {
    success: number
    failed: number
    results: any[]
    errors: any[]
}

export type ChangeCompanyStatusPayload = {
    status: CompanyStatus
}

/* =========================================================
   CLIENT COMPANY APIs
========================================================= */

/* =========================================================
   CLIENT COMPANY APIs
========================================================= */

export const apiGetClientCompanies = async (
    params?: any,
): Promise<ClientCompanyListResponse> => {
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
    if (mappedParams.group) {
        mappedParams.groupId = mappedParams.group
        delete mappedParams.group
    }
    if (mappedParams.groupName) {
        // If searching by group name string
        mappedParams.clientGroupName = mappedParams.groupName
        delete mappedParams.groupName
    }
    if (mappedParams.name) {
        mappedParams.companyName = mappedParams.name
        delete mappedParams.name
    }
    if (mappedParams.code) {
        mappedParams.companyCode = mappedParams.code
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
        url: endpointConfig.clientCompanies,
        method: 'get',
        params: mappedParams,
    })
    return response
}

export const apiGetActiveClientCompanies = async (): Promise<ClientCompany[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientCompaniesActive,
        method: 'get',
        params: { limit: 1000 },
    })
    return response.data || response
}

export const apiGetClientCompanyById = async (
    id: string,
): Promise<ClientCompany> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientCompanies}/${id}`,
        method: 'get',
    })
    return response
}

export const apiCreateClientCompany = async (
    data: CreateClientCompanyPayload,
): Promise<ClientCompany> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientCompanies,
        method: 'post',
        data,
    })
    return response
}

export const apiUpdateClientCompany = async (
    id: string,
    data: UpdateClientCompanyPayload,
): Promise<ClientCompany> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientCompanies}/${id}`,
        method: 'put',
        data,
    })
    return response
}

export const apiDeleteClientCompany = async (id: string): Promise<void> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientCompanies}/${id}`,
        method: 'delete',
    })
    return response
}

export const apiChangeClientCompanyStatus = async (
    id: string,
    data: ChangeCompanyStatusPayload,
): Promise<ClientCompany> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.clientCompanies}/${id}/status`,
        method: 'patch',
        data,
    })
    return response
}

/* =========================================================
   BULK OPERATIONS
========================================================= */

export const apiBulkCreateClientCompanies = async (
    data: BulkCreateCompanyPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientCompaniesBulkCreate,
        method: 'post',
        data,
    })
    return response
}

export const apiBulkUpdateClientCompanies = async (
    data: BulkUpdateCompanyPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientCompaniesBulkUpdate,
        method: 'put',
        data,
    })
    return response
}

export const apiBulkDeleteClientCompanies = async (
    data: BulkDeleteCompanyPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientCompaniesBulkDelete,
        method: 'post',
        data,
    })
    return response
}

/* =========================================================
   EXCEL UPLOAD
========================================================= */

export const apiUploadClientCompaniesExcel = async (
    file: File,
): Promise<BulkOperationResponse> => {
    const formData = new FormData()
    formData.append('file', file)

    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.clientCompaniesUploadExcel,
        method: 'post',
        data: formData as any,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
}
export const apiDownloadClientCompanies = async (params?: any): Promise<void> => {
    const mappedParams: any = { ...params }
    if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
    if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
    if (mappedParams.query) mappedParams.search = mappedParams.query

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.clientCompaniesExportExcel,
        method: 'get',
        params: mappedParams,
        responseType: 'blob',
    })

    const url = window.URL.createObjectURL(new Blob([response as any]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'client_companies.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
