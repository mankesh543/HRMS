import { mock } from '../MockAdapter'
import {
    scrumboardData,
    projectListData,
    projectDetailsData,
    tasksData,
    issueData,
} from '../data/projectsData'
import { usersData } from '../data/usersData'

mock.onGet(new RegExp('/projects$')).reply(() => {
    return [200, projectListData]
})

mock.onPost(new RegExp('/projects$')).reply((request) => {
    if (request.data.length > 0) {
        projectListData.push(JSON.parse(request.data))

        return [200, projectListData]
    }
    return [400, {}]
})

mock.onGet(new RegExp('/projects/\\d+$')).reply(function (config) {
    const id = config.url?.split('/')[2]
    let project = projectListData.find((product) => product.id === id)

    if (!project) {
        project = projectListData[0]
    }

    const projectDetails = { ...projectDetailsData, ...project }

    return [200, projectDetails]
})

mock.onGet(new RegExp('/projects/scrum-board$')).reply(() => {
    return [200, scrumboardData]
})

mock.onGet(new RegExp('/projects/scrum-board/members$')).reply(() => {
    const borderMembersId = ['3', '2', '4', '7', '1', '10', '9']
    const participantMembers = usersData.filter((user) =>
        borderMembersId.includes(user.id),
    )
    return [
        200,
        {
            participantMembers,
            allMembers: usersData,
        },
    ]
})

mock.onGet(new RegExp('/projects/tasks')).reply((config) => {
    const { query, ...restParams } = config.params || {}

    // Flatten the grouped tasksData into a single list
    let allTasks: any[] = []
    Object.values(tasksData).forEach((tasks: any) => {
        allTasks = [...allTasks, ...tasks]
    })

    let filteredTasks = [...allTasks]

    if (query) {
        const lowerQuery = query.toLowerCase()
        filteredTasks = filteredTasks.filter(
            (task) =>
                Object.values(task).some(val =>
                    typeof val === 'string' && val.toLowerCase().includes(lowerQuery)
                ) ||
                (task.assignee?.name?.toLowerCase().includes(lowerQuery))
        )
    }

    // Generic Field Filtering
    const technicalParams = ['page', 'limit', 'search', 'query', 'sortBy', 'sortOrder', 'pageIndex', 'pageSize', 'sort']
    Object.keys(restParams).forEach(key => {
        const filterValue = restParams[key]
        if (filterValue && !technicalParams.includes(key)) {
            filteredTasks = filteredTasks.filter(item => {
                const itemValue = (item as any)[key]
                if (itemValue === undefined || itemValue === null) return false
                return String(itemValue).toLowerCase().includes(String(filterValue).toLowerCase())
            })
        }
    })

    return [200, filteredTasks]
})

mock.onGet(new RegExp('/projects/tasks/\\d+$')).reply(function () {
    return [200, issueData]
})
