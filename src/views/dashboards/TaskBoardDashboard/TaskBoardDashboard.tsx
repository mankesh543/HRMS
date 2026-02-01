import { useEffect, useState } from 'react'
import Loading from '@/components/shared/Loading'
import UpcomingSchedule from './components/UpcomingSchedule'
import CurrentTasks from './components/CurrentTasks'
import Schedule from './components/Schedule'
import ProjectOverview from './components/ProjectOverview'
import { DASHBOARDS_PREFIX_PATH, CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import { projectData } from '@/mock/data/dashboardData'
import type { GetProjectDashboardResponse, Task as DashboardTask } from './types'
import { apiGetTasks, TaskViewMode, Task } from '@/services/TaskService'
import useAuth from '@/auth/useAuth'
import dayjs from 'dayjs'

const TaskBoardDashboard = () => {
    const { user } = useAuth()
    const [isLoading, setIsLoading] = useState(true)
    const [dashboardData, setDashboardData] = useState<any>({
        projectOverview: {
            ongoingProject: 0,
            projectCompleted: 0,
            upcomingProject: 0
        },
        schedule: projectData.schedule,
    })

    const [tasks, setTasks] = useState<{
        myPending: { data: DashboardTask[], total: number }
        myCompleted: { data: DashboardTask[], total: number }
        teamPending: { data: DashboardTask[], total: number }
        teamCompleted: { data: DashboardTask[], total: number }
        reviewMy: { data: DashboardTask[], total: number }
        reviewTeam: { data: DashboardTask[], total: number }
    }>({
        myPending: { data: [], total: 0 },
        myCompleted: { data: [], total: 0 },
        teamPending: { data: [], total: 0 },
        teamCompleted: { data: [], total: 0 },
        reviewMy: { data: [], total: 0 },
        reviewTeam: { data: [], total: 0 },
    })

    const mapLiveTaskToDashboardTask = (task: Task): DashboardTask => ({
        id: task.id,
        name: task.taskTitle || 'Untitled Task',
        dueDate: task.deadline || '',
        checked: task.taskStatus === 'Completed',
        progress: '0',
        priority: task.priority || 'Medium',
        createdAt: task.createdTime || '',
        assignee: {
            name: task.assignee ? (task.assignee.firstName ? `${task.assignee.firstName} ${task.assignee.lastName}` : (task.assignee.userName || 'Unknown')) : 'Unassigned',
            img: ''
        },
        taskNo: task.taskNo
    })

    const fetchDashboardData = async () => {
        if (!user?.userId) return
        setIsLoading(true)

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
                let payload = res
                if (payload?.data && !Array.isArray(payload.data)) {
                    payload = payload.data
                }
                const data = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : [])
                const total = payload?.meta?.total ?? (Array.isArray(payload) ? payload.length : (data.length || 0))

                return {
                    data: (data as Task[]).map(mapLiveTaskToDashboardTask),
                    total: total as number
                }
            }

            const myPending = extract(results[0])
            const myCompleted = extract(results[1])
            const teamPending = extract(results[2])
            const teamCompleted = extract(results[3])
            const reviewMy = extract(results[4])
            const reviewTeam = extract(results[5])

            setTasks({
                myPending,
                myCompleted,
                teamPending,
                teamCompleted,
                reviewMy,
                reviewTeam
            })

            setDashboardData((prev: any) => ({
                ...prev,
                projectOverview: {
                    criticalProject: [
                        ...myPending.data,
                        ...teamPending.data,
                    ].filter((t: any) => t.dueDate && dayjs(t.dueDate).isBefore(dayjs())).length,
                    myPending: myPending.total,
                    teamPending: teamPending.total,
                    reviewPending: reviewMy.total + reviewTeam.total
                }
            }))
        } catch (e) {
            console.error('Error fetching dashboard tasks', e)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchDashboardData()
    }, [user?.userId])

    const conceptsPrefix = `${CONCEPTS_PREFIX_PATH}/tasks`

    return (
        <Loading loading={isLoading}>
            <div className="flex flex-col gap-4">
                <div className="flex flex-col xl:flex-row gap-4">
                    <div className="flex flex-col gap-4 flex-1 xl:max-w-[calc(100%-350px)]">
                        <ProjectOverview data={dashboardData.projectOverview} />
                        <Schedule data={dashboardData.schedule} />
                    </div>
                    <div className="flex flex-col xl:w-[350px]">
                        <UpcomingSchedule
                            data={tasks.myPending.data}
                            className="h-full"
                        />
                    </div>
                </div>

                {/* Grid 1: Pending Tasks */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    <div className="md:col-span-1 xl:col-span-1">
                        <CurrentTasks
                            data={tasks.myPending.data}
                            title="My Pending Tasks"
                            endpoint={`${conceptsPrefix}?viewMode=MY_PENDING&taskStatus=Pending`}
                        />
                    </div>
                    <div className="md:col-span-1 xl:col-span-1">
                        <CurrentTasks
                            data={tasks.teamPending.data}
                            title="Team Pending Tasks"
                            endpoint={`${conceptsPrefix}?viewMode=TEAM_PENDING&taskStatus=Pending`}
                        />
                    </div>
                    <div className="md:col-span-1 xl:col-span-1">
                        <CurrentTasks
                            data={tasks.reviewMy.data}
                            title="Review Pending by Me"
                            endpoint={`${conceptsPrefix}?viewMode=REVIEW_PENDING_BY_ME&taskStatus=ReviewPending`}
                        />
                    </div>
                </div>

                {/* Grid 2: Review & Completed Tasks */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    <div className="md:col-span-1 xl:col-span-1">
                        <CurrentTasks
                            data={tasks.reviewTeam.data}
                            title="Review Pending by Team"
                            endpoint={`${conceptsPrefix}?viewMode=REVIEW_PENDING_BY_TEAM&taskStatus=ReviewPending`}
                        />
                    </div>
                    <div className="md:col-span-1 xl:col-span-1">
                        <CurrentTasks
                            data={tasks.myCompleted.data}
                            title="My Completed Tasks"
                            endpoint={`${conceptsPrefix}?viewMode=MY_COMPLETED&taskStatus=Completed`}
                            isCompletedView
                        />
                    </div>
                    <div className="md:col-span-1 xl:col-span-1">
                        <CurrentTasks
                            data={tasks.teamCompleted.data}
                            title="Team Completed Tasks"
                            endpoint={`${conceptsPrefix}?viewMode=TEAM_COMPLETED&taskStatus=Completed`}
                            isCompletedView
                        />
                    </div>
                </div>
            </div>
        </Loading>
    )
}

export default TaskBoardDashboard
