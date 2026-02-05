import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export type UploadJobStatus =
    | 'queued'
    | 'processing'
    | 'completed'
    | 'failed'

export type UploadJobResponse = {
    jobId: string
    status: UploadJobStatus
    module: string
    fileName: string
    userId: string
    message?: string
    success?: number
    failed?: number
    createdAt: string
    updatedAt: string
    startedAt?: string
    finishedAt?: string
}

export const apiGetUploadStatus = async (
    jobId: string,
): Promise<UploadJobResponse> => {
    return ApiService.fetchDataWithAxios<UploadJobResponse>({
        url: `${endpointConfig.uploadsStatus}/${jobId}`,
        method: 'get',
    })
}
