import ApiService from './ApiService'

export async function apiGetStickyNotes<T>() {
    return ApiService.fetchDataWithAxios<T>({
        url: '/sticky-note',
        method: 'get',
    })
}

export async function apiCreateStickyNote<T, U>(data: U) {
    return ApiService.fetchDataWithAxios<T>({
        url: '/sticky-note',
        method: 'post',
        data,
    })
}

export async function apiUpdateStickyNote<T, U>(id: string, data: U) {
    return ApiService.fetchDataWithAxios<T>({
        url: `/sticky-note/${id}`,
        method: 'patch',
        data,
    })
}

export async function apiDeleteStickyNote<T>(id: string) {
    return ApiService.fetchDataWithAxios<T>({
        url: `/sticky-note/${id}`,
        method: 'delete',
    })
}
