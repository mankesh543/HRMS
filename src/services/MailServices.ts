import { mailData } from '@/mock/data/mailData'

export async function apiGetMails<T, U extends Record<string, unknown>>(
    params: U,
) {
    // Basic filtering if needed, otherwise return all
    return mailData as T
}

export async function apiGetMail<T, U extends Record<string, unknown>>({
    id,
}: U) {
    const data = mailData.find((item) => item.id === id)
    return data as T
}
