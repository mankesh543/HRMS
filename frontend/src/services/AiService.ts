import { chatHistoryData, imageData } from '@/mock/data/aiData'

export async function apiPostChat<T>(data: {
    prompt: string
    attachments?: File[]
}) {
    // Return a mock response for any prompt
    return {
        id: 'mock-response',
        content: `This is a mock response to: ${data.prompt}`,
        timestamp: Math.floor(Date.now() / 1000),
        sender: {
            id: 'ai',
            name: 'Chat AI',
            avatarImageUrl: '/img/thumbs/ai.jpg',
        },
    } as unknown as T
}

export async function apiGetChatHistory<T>() {
    return chatHistoryData as T
}

export async function apiGetImages<T, U extends Record<string, unknown>>(
    params: U,
) {
    return {
        data: imageData,
        loadable: false,
    } as unknown as T
}

export async function apiPostImages<T, U extends Record<string, unknown>>(
    data: U,
) {
    // Return a subset of images as mock generation result
    return imageData.slice(0, 4) as T
}
