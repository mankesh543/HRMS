import { productsData } from '@/mock/data/productData'

export async function apiGetProductList<T, U extends Record<string, unknown>>(
    params: U,
) {
    return {
        data: productsData,
        meta: {
            total: productsData.length,
            page: 1,
            limit: productsData.length,
            totalPages: 1,
        },
    } as unknown as T
}

export async function apiGetProduct<T, U extends Record<string, unknown>>({
    id,
}: U) {
    const product = productsData.find((item) => item.id === id)
    return product as T
}
