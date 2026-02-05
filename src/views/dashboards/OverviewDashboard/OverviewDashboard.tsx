import { useEffect, useState, useCallback } from 'react'
import { projectData } from '@/mock/data/dashboardData'
import ProjectOverview from './components/ProjectOverview'
import TaskTable from './components/TaskTable'
import { apiGetTasks, TaskViewMode, Task } from '@/services/TaskService'
import useAuth from '@/auth/useAuth'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'
import { useNotificationStore } from '@/store/notificationStore'
import dayjs from 'dayjs'

type TaskState = {
    data: Task[]
    total: number
    page: number
}

const OverviewDashboard = () => {
    const { user } = useAuth()

    const [tasks, setTasks] = useState<{
        myPending: TaskState
        myCompleted: TaskState
        teamPending: TaskState
        teamCompleted: TaskState
        reviewMy: TaskState
        reviewTeam: TaskState
    }>({
        myPending: { data: [], total: 0, page: 1 },
        myCompleted: { data: [], total: 0, page: 1 },
        teamPending: { data: [], total: 0, page: 1 },
        teamCompleted: { data: [], total: 0, page: 1 },
        reviewMy: { data: [], total: 0, page: 1 },
        reviewTeam: { data: [], total: 0, page: 1 },
    })

    const extract = (res: any, label?: string) => {
        console.log(`[OverviewDashboard] Raw API response for ${label}:`, res)
        let payload = res

        if (payload && typeof payload === 'object' && 'data' in payload && !Array.isArray(payload.data)) {
            if (payload.data && typeof payload.data === 'object' && 'data' in payload.data) {
                payload = payload.data
            }
        }

        let data = Array.isArray(payload?.data)
            ? payload.data
            : (Array.isArray(payload) ? payload : [])

        data = data.map((task: any) => {
            if (task?.data && typeof task.data === 'object' && task.data.id) {
                return task.data
            }
            return task
        })

        const validatedData = data.filter((task: any) => !!task?.id)

        const total = payload?.meta?.total ??
            (payload?.total ??
                (Array.isArray(payload) ? payload.length : (validatedData.length || 0)))

        return {
            data: validatedData as Task[],
            total: (Number(total) || 0) as number
        }
    }

    const fetchCategory = useCallback(async (viewMode: TaskViewMode, page: number, key: keyof typeof tasks) => {
        if (!user?.userId) return
        try {
            const res = await apiGetTasks({ viewMode, pageIndex: page, limit: 10 })
            const { data, total } = extract(res, viewMode)
            setTasks(prev => ({
                ...prev,
                [key]: { data, total, page }
            }))
        } catch (e) {
            console.error(`Error fetching ${viewMode}`, e)
        }
    }, [user?.userId])

    const fetchAllTasks = useCallback(async () => {
        if (!user?.userId) return

        try {
            const results = await Promise.all([
                apiGetTasks({ viewMode: TaskViewMode.MY_PENDING, page: tasks.myPending.page, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.MY_COMPLETED, page: tasks.myCompleted.page, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.TEAM_PENDING, page: tasks.teamPending.page, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.TEAM_COMPLETED, page: tasks.teamCompleted.page, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.REVIEW_PENDING_BY_ME, page: tasks.reviewMy.page, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.REVIEW_PENDING_BY_TEAM, page: tasks.reviewTeam.page, limit: 10 }),
            ])

            setTasks({
                myPending: { ...extract(results[0], 'MY_PENDING'), page: tasks.myPending.page },
                myCompleted: { ...extract(results[1], 'MY_COMPLETED'), page: tasks.myCompleted.page },
                teamPending: { ...extract(results[2], 'TEAM_PENDING'), page: tasks.teamPending.page },
                teamCompleted: { ...extract(results[3], 'TEAM_COMPLETED'), page: tasks.teamCompleted.page },
                reviewMy: { ...extract(results[4], 'REVIEW_PENDING_BY_ME'), page: tasks.reviewMy.page },
                reviewTeam: { ...extract(results[5], 'REVIEW_PENDING_BY_TEAM'), page: tasks.reviewTeam.page },
            })
        } catch (e) {
            console.error('Error fetching dashboard tasks', e)
        }
    }, [user?.userId, tasks.myPending.page, tasks.myCompleted.page, tasks.teamPending.page, tasks.teamCompleted.page, tasks.reviewMy.page, tasks.reviewTeam.page])

    const refreshCount = useReusableTableStore((state) => state.refreshCount)
    const latestNotification = useNotificationStore((state) => state.latestNotification)

    useEffect(() => {
        if (user?.userId) {
            fetchAllTasks()
        }
    }, [user?.userId, refreshCount])

    useEffect(() => {
        if (latestNotification && user?.userId) {
            fetchAllTasks()
        }
    }, [latestNotification, user?.userId, fetchAllTasks])

    return (
        <div className="flex flex-col gap-4">
            <ProjectOverview
                data={{
                    criticalProject: [
                        ...(tasks.myPending.data || []),
                        ...(tasks.teamPending.data || [])
                    ].filter(task => task.deadline && dayjs(task.deadline).isBefore(dayjs())).length,
                    upcomingProject: tasks.myPending.total || 0,
                    projectCompleted: tasks.teamPending.total || 0,
                    totalProject: (tasks.reviewMy.total || 0) + (tasks.reviewTeam.total || 0)
                } as any}
            />

            <div className="grid grid-cols-1 gap-4">
                <TaskTable
                    title="My Pending Tasks"
                    count={tasks.myPending.total}
                    data={tasks.myPending.data}
                    pagingData={{ total: tasks.myPending.total, pageIndex: tasks.myPending.page, pageSize: 10 }}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/workspace/tasks/create"
                    viewAllRoute="/workspace/tasks?viewMode=MY_PENDING&taskStatus=Pending"
                    onRefresh={() => fetchCategory(TaskViewMode.MY_PENDING, tasks.myPending.page, 'myPending')}
                    onPageChange={(page) => fetchCategory(TaskViewMode.MY_PENDING, page, 'myPending')}
                />
                <TaskTable
                    title="Team Pending Tasks"
                    count={tasks.teamPending.total}
                    data={tasks.teamPending.data}
                    pagingData={{ total: tasks.teamPending.total, pageIndex: tasks.teamPending.page, pageSize: 10 }}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/workspace/tasks/create"
                    viewAllRoute="/workspace/tasks?viewMode=TEAM_PENDING&taskStatus=Pending"
                    onRefresh={() => fetchCategory(TaskViewMode.TEAM_PENDING, tasks.teamPending.page, 'teamPending')}
                    onPageChange={(page) => fetchCategory(TaskViewMode.TEAM_PENDING, page, 'teamPending')}
                />
                <TaskTable
                    title="Review Pending by Me"
                    count={tasks.reviewMy.total}
                    data={tasks.reviewMy.data}
                    pagingData={{ total: tasks.reviewMy.total, pageIndex: tasks.reviewMy.page, pageSize: 10 }}
                    currentUserId={user?.userId || undefined}
                    viewAllRoute="/workspace/tasks?viewMode=REVIEW_PENDING_BY_ME&taskStatus=Review Pending"
                    onRefresh={() => fetchCategory(TaskViewMode.REVIEW_PENDING_BY_ME, tasks.reviewMy.page, 'reviewMy')}
                    onPageChange={(page) => fetchCategory(TaskViewMode.REVIEW_PENDING_BY_ME, page, 'reviewMy')}
                />
                <TaskTable
                    title="Review Pending by Team"
                    count={tasks.reviewTeam.total}
                    data={tasks.reviewTeam.data}
                    pagingData={{ total: tasks.reviewTeam.total, pageIndex: tasks.reviewTeam.page, pageSize: 10 }}
                    currentUserId={user?.userId || undefined}
                    viewAllRoute="/workspace/tasks?viewMode=REVIEW_PENDING_BY_TEAM&taskStatus=Review Pending"
                    onRefresh={() => fetchCategory(TaskViewMode.REVIEW_PENDING_BY_TEAM, tasks.reviewTeam.page, 'reviewTeam')}
                    onPageChange={(page) => fetchCategory(TaskViewMode.REVIEW_PENDING_BY_TEAM, page, 'reviewTeam')}
                />
                <TaskTable
                    title="My Completed Tasks"
                    count={tasks.myCompleted.total}
                    data={tasks.myCompleted.data}
                    pagingData={{ total: tasks.myCompleted.total, pageIndex: tasks.myCompleted.page, pageSize: 10 }}
                    currentUserId={user?.userId || undefined}
                    viewAllRoute="/workspace/tasks?viewMode=MY_COMPLETED&taskStatus=Completed"
                    onRefresh={() => fetchCategory(TaskViewMode.MY_COMPLETED, tasks.myCompleted.page, 'myCompleted')}
                    onPageChange={(page) => fetchCategory(TaskViewMode.MY_COMPLETED, page, 'myCompleted')}
                    collapsible
                    defaultCollapsed
                />

                <TaskTable
                    title="Team Completed Tasks"
                    count={tasks.teamCompleted.total}
                    data={tasks.teamCompleted.data}
                    pagingData={{ total: tasks.teamCompleted.total, pageIndex: tasks.teamCompleted.page, pageSize: 10 }}
                    currentUserId={user?.userId || undefined}
                    viewAllRoute="/workspace/tasks?viewMode=TEAM_COMPLETED&taskStatus=Completed"
                    onRefresh={() => fetchCategory(TaskViewMode.TEAM_COMPLETED, tasks.teamCompleted.page, 'teamCompleted')}
                    onPageChange={(page) => fetchCategory(TaskViewMode.TEAM_COMPLETED, page, 'teamCompleted')}
                    collapsible
                    defaultCollapsed
                />
            </div>
        </div>
    )
}

export default OverviewDashboard
