import { mock } from '../MockAdapter'
import { clientGroupData } from '../data/clientGroupData'
import appConfig from '@/configs/app.config'

// Only mock if enableMock is true
if (appConfig.enableMock) {
    mock.onGet(/\/client-groups/).reply((config) => {
        // Check if it's a single item request (e.g., /client-groups/1)
        const urlParts = config.url?.replace(/\?.*/, '').split('/') || []
        const lastPart = urlParts[urlParts.length - 1]

        // If it's a specific action or sub-route, let other handlers handle it if they exist
        // But since we use regex onGet(/\/client-groups/), this catches everything starting with it.

        if (lastPart === 'active') {
            const activeGroups = clientGroupData.filter(item => item.status === 'ACTIVE')
            return [200, activeGroups]
        }

        // If it's a specific ID (not 'client-groups')
        if (lastPart && lastPart !== 'client-groups') {
            const item = clientGroupData.find((item) => item.id === lastPart)
            if (item) return [200, item]
            return [404, { message: 'Client group not found' }]
        }

        // Default: List with pagination
        const { page = 1, limit = 10, search, query, ...restParams } = config.params || {}

        let filteredData = [...clientGroupData]

        const searchTerm = (query || search)?.toLowerCase()

        if (searchTerm) {
            filteredData = filteredData.filter(item =>
                Object.values(item).some(val =>
                    String(val).toLowerCase().includes(searchTerm)
                )
            )
        }

        // Generic Field Filtering
        const technicalParams = ['page', 'limit', 'search', 'query', 'sortBy', 'sortOrder', 'pageIndex', 'pageSize', 'sort']
        Object.keys(restParams).forEach(key => {
            const filterValue = restParams[key]
            if (filterValue && !technicalParams.includes(key)) {
                filteredData = filteredData.filter(item => {
                    const itemValue = (item as any)[key]
                    if (itemValue === undefined || itemValue === null) return false
                    return String(itemValue).toLowerCase().includes(String(filterValue).toLowerCase())
                })
            }
        })

        const total = filteredData.length
        const totalPages = Math.ceil(total / limit)
        const start = (Math.max(0, page - 1)) * limit
        const paginatedData = filteredData.slice(start, start + limit)

        return [
            200,
            {
                data: paginatedData,
                meta: {
                    total,
                    page: Number(page),
                    limit: Number(limit),
                    totalPages,
                },
            },
        ]
    })
}
