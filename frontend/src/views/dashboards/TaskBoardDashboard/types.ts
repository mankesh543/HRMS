import type { ExtendedTask } from '@/components/shared/GanttChart'

export type Project = {
    myPending: number
    teamPending: number
    reviewPending: number
    criticalProject: number
}

export type Task = {
    id: string
    name: string
    dueDate: number | string
    checked: boolean
    progress: string
    priority: string
    createdAt?: number | string
    assignee: {
        name: string
        img: string
    }
    taskNo?: string
}

export type GetProjectDashboardResponse = {
    projectOverview: Project
    currentTasks: Task[]
    schedule: ExtendedTask[]
}
