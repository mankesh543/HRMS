import { fileListData } from '@/mock/data/filesData'

export async function apiGetFiles<T, U extends Record<string, unknown>>(
    params: U,
) {
    return {
        list: fileListData,
        directory: [
            { id: '1', label: 'Home' },
            { id: '2', label: 'Documents' },
        ],
    } as unknown as T
}
