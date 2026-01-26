import { useEffect, useState } from 'react'
import { eCommerceData, projectData } from '@/mock/data/dashboardData'
// import type { GetEcommerceDashboardResponse, Project } from './types'
import ProjectOverview from './components/ProjectOverview'
import TaskTable from './components/TaskTable'
import { apiGetTasks, TaskViewMode, Task } from '@/services/TaskService'
import useAuth from '@/auth/useAuth'

const OverviewDashboard = () => {
    const { user } = useAuth()
    const [dashboardData] = useState<any>({
        ...eCommerceData,
        projectOverview: projectData.projectOverview
    })

    const [tasks, setTasks] = useState<{
        myPending: { data: Task[], total: number }
        myCompleted: { data: Task[], total: number }
        teamPending: { data: Task[], total: number }
        teamCompleted: { data: Task[], total: number }
        reviewMy: { data: Task[], total: number }
        reviewTeam: { data: Task[], total: number }
    }>({
        myPending: { data: [], total: 0 },
        myCompleted: { data: [], total: 0 },
        teamPending: { data: [], total: 0 },
        teamCompleted: { data: [], total: 0 },
        reviewMy: { data: [], total: 0 },
        reviewTeam: { data: [], total: 0 },
    })

    const fetchTasks = async () => {
        if (!user?.userId) return

        try {
            const results = await Promise.all([
                apiGetTasks({ viewMode: TaskViewMode.MY_PENDING, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.MY_COMPLETED, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.TEAM_PENDING, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.TEAM_COMPLETED, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.REVIEW_PENDING_BY_ME, limit: 10 }),
                apiGetTasks({ viewMode: TaskViewMode.REVIEW_PENDING_BY_TEAM, limit: 10 }),
            ])

            const extract = (res: any) => {
                const payload = res?.data?.data ? res.data : (res?.data || res)
                return {
                    data: (payload?.data || []) as Task[],
                    total: (payload?.meta?.total || 0) as number
                }
            }

            setTasks({
                myPending: extract(results[0]),
                myCompleted: extract(results[1]),
                teamPending: extract(results[2]),
                teamCompleted: extract(results[3]),
                reviewMy: extract(results[4]),
                reviewTeam: extract(results[5]),
            })
        } catch (e) {
            console.error('Error fetching dashboard tasks', e)
        }
    }

    useEffect(() => {
        fetchTasks()
    }, [user?.userId])

    return (
        <div className="flex flex-col gap-4">
            {/* Render Overview Component once at the top */}
            <ProjectOverview data={dashboardData.projectOverview || projectData.projectOverview} />

            {/* Render Reusable Task Table component 6 times with different titles */}
            <div className="grid grid-cols-1 gap-4">
                <TaskTable
                    title="My Pending Tasks"
                    count={tasks.myPending.total}
                    data={tasks.myPending.data}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/concepts/tasks/create"
                    viewAllRoute="/concepts/tasks"
                    onRefresh={fetchTasks}
                />
                <TaskTable
                    title="Team Pending Tasks"
                    count={tasks.teamPending.total}
                    data={tasks.teamPending.data}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/concepts/tasks/create"
                    viewAllRoute="/concepts/tasks"
                    onRefresh={fetchTasks}
                />
                <TaskTable
                    title="Review Pending by Me"
                    count={tasks.reviewMy.total}
                    data={tasks.reviewMy.data}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/concepts/tasks/create"
                    viewAllRoute="/concepts/tasks"
                    onRefresh={fetchTasks}
                />
                <TaskTable
                    title="Review Pending by Team"
                    count={tasks.reviewTeam.total}
                    data={tasks.reviewTeam.data}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/concepts/tasks/create"
                    viewAllRoute="/concepts/tasks"
                    onRefresh={fetchTasks}
                />
                <TaskTable
                    title="My Completed Tasks"
                    count={tasks.myCompleted.total}
                    data={tasks.myCompleted.data}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/concepts/tasks/create"
                    viewAllRoute="/concepts/tasks"
                    onRefresh={fetchTasks}
                    collapsible
                    defaultCollapsed
                />

                <TaskTable
                    title="Team Completed Tasks"
                    count={tasks.teamCompleted.total}
                    data={tasks.teamCompleted.data}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/concepts/tasks/create"
                    viewAllRoute="/concepts/tasks"
                    onRefresh={fetchTasks}
                    collapsible
                    defaultCollapsed
                />


            </div>
        </div>
    )
}

export default OverviewDashboard
