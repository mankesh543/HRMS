import {
    profileData,
    notificationSettingsData,
    billingSettingsData,
    intergrationSettingData,
    roleGroupsData,
    pricingPlansData,
} from '@/mock/data/accountsData'
import { usersData } from '@/mock/data/usersData'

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
    return roleGroupsData as T
}

export async function apiGetPricingPlans<T>() {
    return pricingPlansData as T
}
