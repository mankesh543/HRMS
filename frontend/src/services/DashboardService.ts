import { projectData } from '@/mock/data/dashboardData'

export async function apiGetEcommerceDashboard<T>() {
    return {} as T
}

export async function apiGetProjectDashboard<T>() {
    return projectData as T
}
