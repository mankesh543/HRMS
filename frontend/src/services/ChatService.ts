import { chatList, conversationList } from '@/mock/data/chatData'

export async function apiGetChats<T>() {
    return chatList as T
}

export async function apiGetConversation<T>({ id }: { id: string }) {
    const data = conversationList.find((item) => item.id === id)
    return data as T
}

export async function apiGetContacts<T>() {
    // This could also come from mock data if needed
    return [] as unknown as T
}

export async function apiGetContactDetails<T>({ id }: { id: string }) {
    // This could also come from mock data if needed
    return {} as T
}
