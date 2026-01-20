import { mutate } from 'swr'

/**
 * Revalidates SWR keys that match a specific pattern or base key.
 * This is useful for ReusableTable which uses complex array keys like [baseKey, params].
 * 
 * @param swrKey The base string key to revalidate
 */
export const revalidateTable = (swrKey: string) => {
    mutate(
        (key) => {
            if (typeof key === 'string') {
                return key === swrKey
            }
            if (Array.isArray(key)) {
                return key[0] === swrKey
            }
            return false
        },
        undefined,
        { revalidate: true }
    )
}
