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
        const { page = 1, limit = 10, search } = config.params || {}

        let filteredData = [...clientGroupData]

        if (search) {
            filteredData = filteredData.filter(item =>
                item.groupName.toLowerCase().includes(search.toLowerCase()) ||
                item.groupCode.toLowerCase().includes(search.toLowerCase())
            )
        }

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
