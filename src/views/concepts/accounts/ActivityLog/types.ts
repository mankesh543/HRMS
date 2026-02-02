export type Activity = {
    id: string
    date: number
    events: Array<{
        type: string
        dateTime: number
        taskNo?: string
        status?: number
        userName: string
        userImg?: string
        comment?: string
        tags?: string[]
        files?: string[]
        assignee?: string
    }>
}

export type Activities = Activity[]

export type GetActivityLogResponse = {
    data: Activities
    loadable: boolean
    taskDetails?: {
        taskNo: string
        taskTitle: string
        priority: string
        taskStatus: string
        deadline: string
        createdTime: string
        document?: string
        remarkChat?: string
        project?: { projectName: string }
        assignee?: { teamName: string; avatar?: string }
        creator?: { teamName: string; avatar?: string }
        targetTeam?: { teamName: string; avatar?: string }
        targetGroup?: { groupName: string }
        worker?: { teamName: string; avatar?: string }
    }
}
