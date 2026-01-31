import { useEffect, useState } from 'react'
import { projectData } from '@/mock/data/dashboardData'
// import type { GetEcommerceDashboardResponse, Project } from './types'
import ProjectOverview from './components/ProjectOverview'
import TaskTable from './components/TaskTable'
import { apiGetTasks, TaskViewMode, Task } from '@/services/TaskService'
import useAuth from '@/auth/useAuth'
import { useReusableTableStore } from '@/components/shared/ReusableTable/store/ReusableTableStore'

const OverviewDashboard = () => {
    const { user } = useAuth()
    const [dashboardData] = useState<any>({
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

            const extract = (res: any, title: string) => {
                console.log(`[Dashboard Debug] ${title} Raw Response:`, res);

                let payload = res
                // Handle nested data structures correctly
                if (payload && typeof payload === 'object' && 'data' in payload && !Array.isArray(payload.data)) {
                    // Check if it's { data: { data: [], meta: {} } } or { data: [], meta: {} }
                    if (payload.data && typeof payload.data === 'object' && 'data' in payload.data) {
                        payload = payload.data
                    } else {
                        // Keep current payload as it might contain meta outside data
                    }
                }

                const data = Array.isArray(payload?.data)
                    ? payload.data
                    : (Array.isArray(payload) ? payload : [])

                const total = payload?.meta?.total ??
                    (payload?.total ??
                        (Array.isArray(payload) ? payload.length : (data.length || 0)))

                console.log(`[Dashboard Debug] ${title} Processed:`, {
                    itemsFound: data.length,
                    totalInMeta: total,
                });

                return {
                    data: (data || []) as Task[],
                    total: (Number(total) || 0) as number
                }
            }

            setTasks({
                myPending: extract(results[0], 'myPending'),
                myCompleted: extract(results[1], 'myCompleted'),
                teamPending: extract(results[2], 'teamPending'),
                teamCompleted: extract(results[3], 'teamCompleted'),
                reviewMy: extract(results[4], 'reviewMy'),
                reviewTeam: extract(results[5], 'reviewTeam'),
            })

            console.log('[Dashboard] ===== FINAL STATE SET =====');
        } catch (e) {
            console.error('Error fetching dashboard tasks', e)
        }
    }

    const refreshCount = useReusableTableStore((state) => state.refreshCount)

    useEffect(() => {
        if (user?.userId) {
            fetchTasks()
        }
    }, [user?.userId, refreshCount])

    return (
        <div className="flex flex-col gap-4">
            {/* Render Overview Component with real data counts */}
            <ProjectOverview
                data={{
                    ongoingProject: (tasks.myPending?.total || 0) + (tasks.teamPending?.total || 0),
                    upcomingProject: tasks.myPending?.total || 0,
                    projectCompleted: tasks.teamPending?.total || 0,
                    totalProject: (tasks.reviewMy?.total || 0) + (tasks.reviewTeam?.total || 0)
                } as any}
            />

            {/* Render Reusable Task Table component 6 times with different titles */}
            <div className="grid grid-cols-1 gap-4">
                <TaskTable
                    title="My Pending Tasks"
                    count={tasks.myPending.total}
                    data={tasks.myPending.data}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/concepts/tasks/create"
                    viewAllRoute="/concepts/tasks?viewMode=MY_PENDING&taskStatus=Pending"
                    onRefresh={fetchTasks}
                />
                <TaskTable
                    title="Team Pending Tasks"
                    count={tasks.teamPending.total}
                    data={tasks.teamPending.data}
                    currentUserId={user?.userId || undefined}
                    createTaskRoute="/concepts/tasks/create"
                    viewAllRoute="/concepts/tasks?viewMode=TEAM_PENDING&taskStatus=Pending"
                    onRefresh={fetchTasks}
                />
                <TaskTable
                    title="Review Pending by Me"
                    count={tasks.reviewMy.total}
                    data={tasks.reviewMy.data}
                    currentUserId={user?.userId || undefined}
                    viewAllRoute="/concepts/tasks?viewMode=REVIEW_PENDING_BY_ME&taskStatus=ReviewPending"
                    onRefresh={fetchTasks}
                />
                <TaskTable
                    title="Review Pending by Team"
                    count={tasks.reviewTeam.total}
                    data={tasks.reviewTeam.data}
                    currentUserId={user?.userId || undefined}
                    viewAllRoute="/concepts/tasks?viewMode=REVIEW_PENDING_BY_TEAM&taskStatus=ReviewPending"
                    onRefresh={fetchTasks}
                />
                <TaskTable
                    title="My Completed Tasks"
                    count={tasks.myCompleted.total}
                    data={tasks.myCompleted.data}
                    currentUserId={user?.userId || undefined}
                    viewAllRoute="/concepts/tasks?viewMode=MY_COMPLETED&taskStatus=Completed"
                    onRefresh={fetchTasks}
                    collapsible
                    defaultCollapsed
                />

                <TaskTable
                    title="Team Completed Tasks"
                    count={tasks.teamCompleted.total}
                    data={tasks.teamCompleted.data}
                    currentUserId={user?.userId || undefined}
                    viewAllRoute="/concepts/tasks?viewMode=TEAM_COMPLETED&taskStatus=Completed"
                    onRefresh={fetchTasks}
                    collapsible
                    defaultCollapsed
                />


            </div>
        </div>
    )
}

export default OverviewDashboard
