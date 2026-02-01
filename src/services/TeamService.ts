import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type TeamStatus = 'Active' | 'Inactive' | 'Suspended' | 'Pending_Verification'
export type LoginMethod = 'General' | 'Otp' | 'Ip_address' | 'Ip_Otp'

export type Team = {
    id: string
    teamNo: string
    teamName: string
    email?: string
    phone?: string
    role?: string
    roleId?: string
    roleName?: string
    loginMethod: LoginMethod
    clientGroupId?: string
    companyId?: string
    locationId?: string
    subLocationId?: string
    status: TeamStatus
    remark?: string
    createdAt: string
    updatedAt: string
    clientGroup?: { id: string; groupName: string; groupCode: string }
    company?: { id: string; companyName: string; companyCode: string }
    location?: { id: string; locationName: string; locationCode: string }
    subLocation?: { id: string; subLocationName: string; subLocationCode: string }
    customRole?: { id: string; name: string }
}

export type CreateTeamPayload = {
    teamNo?: string
    teamName: string
    email?: string
    phone?: string
    roleId?: string
    loginMethod?: LoginMethod
    clientGroupId?: string
    companyId?: string
    locationId?: string
    subLocationId?: string
    status?: TeamStatus
    remark?: string
    password?: string
}

export type UpdateTeamPayload = Partial<CreateTeamPayload>

export type TeamListParams = {
    page?: number
    limit?: number
    search?: string
    status?: TeamStatus
    clientGroupId?: string
    companyId?: string
    locationId?: string
    subLocationId?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

export type TeamListResponse = {
    data: Team[]
    meta: {
        total: number
        page: number
        limit: number
        totalPages: number
    }
}

export type BulkCreateTeamPayload = {
    teams: CreateTeamPayload[]
}

export type BulkUpdateTeamPayload = {
    updates: Array<{ id: string } & UpdateTeamPayload>
}

export type BulkDeleteTeamPayload = {
    ids: string[]
}

export type BulkOperationResponse = {
    success: number
    failed: number
    results: any[]
    errors: any[]
}

export type ChangeTeamStatusPayload = {
    status: TeamStatus
}

/* =========================================================
   TEAM APIs
========================================================= */

/* =========================================================
   TEAM APIs
========================================================= */

export const apiGetTeams = async (
    params?: any,
): Promise<TeamListResponse> => {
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
        mappedParams.teamName = mappedParams.name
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
        url: endpointConfig.teams,
        method: 'get',
        params: mappedParams,
    })
    return response
}

export const apiGetActiveTeams = async (): Promise<Team[]> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.teamsActive,
        method: 'get',
        params: { limit: 1000 },
    })
    return response.data || response
}

export const apiGetTeamById = async (
    id: string,
): Promise<Team> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.teams}/${id}`,
        method: 'get',
    })
    return response
}

export const apiCreateTeam = async (
    data: CreateTeamPayload,
): Promise<Team> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.teams,
        method: 'post',
        data,
    })
    return response
}

export const apiUpdateTeam = async (
    id: string,
    data: UpdateTeamPayload,
): Promise<Team> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.teams}/${id}`,
        method: 'put',
        data,
    })
    return response
}

export const apiDeleteTeam = async (id: string): Promise<void> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.teams}/${id}`,
        method: 'delete',
    })
    return response
}

export const apiChangeTeamStatus = async (
    id: string,
    data: ChangeTeamStatusPayload,
): Promise<Team> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.teams}/${id}/status`,
        method: 'patch',
        data,
    })
    return response
}

/* =========================================================
   BULK OPERATIONS
========================================================= */

export const apiBulkCreateTeams = async (
    data: BulkCreateTeamPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.teamsBulkCreate,
        method: 'post',
        data,
    })
    return response
}

export const apiBulkUpdateTeams = async (
    data: BulkUpdateTeamPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.teamsBulkUpdate,
        method: 'put',
        data,
    })
    return response
}

export const apiBulkDeleteTeams = async (
    data: BulkDeleteTeamPayload,
): Promise<BulkOperationResponse> => {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.teamsBulkDelete,
        method: 'post',
        data,
    })
    return response
}

/* =========================================================
   EXCEL UPLOAD
========================================================= */

export const apiUploadTeamsExcel = async (
    file: File,
): Promise<BulkOperationResponse> => {
    const formData = new FormData()
    formData.append('file', file)

    return ApiService.fetchDataWithAxios<BulkOperationResponse>({
        url: endpointConfig.teamsUploadExcel,
        method: 'post',
        data: formData as any,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
}
export const apiDownloadTeams = async (params?: any): Promise<void> => {
    const mappedParams: any = { ...params }
    if (mappedParams.pageIndex) mappedParams.page = mappedParams.pageIndex
    if (mappedParams.pageSize) mappedParams.limit = mappedParams.pageSize
    if (mappedParams.query) mappedParams.search = mappedParams.query

    const response = await ApiService.fetchDataWithAxios<any>({
        url: endpointConfig.teamsExportExcel,
        method: 'get',
        params: mappedParams,
        responseType: 'blob',
    })

    const url = window.URL.createObjectURL(new Blob([response as any]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'teams.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
}
