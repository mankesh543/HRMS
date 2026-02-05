import {
    profileData,
    notificationSettingsData,
    billingSettingsData,
    intergrationSettingData,
    roleGroupsData,
    pricingPlansData,
} from '@/mock/data/accountsData'
import { usersData } from '@/mock/data/usersData'
import ApiService from './ApiService'
import endpointConfig from '@/configs/endpoint.config'

export async function apiGetSettingsProfile<T>() {
    return profileData as T
}

export async function apiGetSettingsNotification<T>() {
    return notificationSettingsData as T
}

export async function apiGetSettingsBilling<T>() {
    return billingSettingsData as T
}

export async function apiGetSettingsIntergration<T>() {
    return intergrationSettingData as T
}

export async function apiGetRolesPermissionsUsers<
    T,
    U extends Record<string, unknown>,
>(params: U) {
    return {
        data: usersData,
        meta: {
            total: usersData.length,
            page: 1,
            limit: usersData.length,
            totalPages: 1,
        },
    } as unknown as T
}

export async function apiGetRolesPermissionsRoles<T>() {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.rbacPrefix}/roles`,
        method: 'get',
    })
    const payload = response?.data ?? response
    return (payload?.data ?? payload) as T
}

export async function apiPostRolesPermissionsRole<T, U>(data: U) {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.rbacPrefix}/roles`,
        method: 'post',
        data,
    })
    const payload = response?.data ?? response
    return (payload?.data ?? payload) as T
}

export async function apiPatchRolesPermissionsRole<T, U>(id: string, data: U) {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.rbacPrefix}/roles/${id}`,
        method: 'patch',
        data,
    })
    const payload = response?.data ?? response
    return (payload?.data ?? payload) as T
}

export async function apiDeleteRolesPermissionsRole<T>(id: string) {
    const response = await ApiService.fetchDataWithAxios<any>({
        url: `${endpointConfig.rbacPrefix}/roles/${id}`,
        method: 'delete',
    })
    const payload = response?.data ?? response
    return (payload?.data ?? payload) as T
}

export async function apiGetPricingPlans<T>() {
    return pricingPlansData as T
}
