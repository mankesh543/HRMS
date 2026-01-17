import Loading from '@/components/shared/Loading'
import { apiGetEcommerceDashboard } from '@/services/DashboardService'
import useSWR from 'swr'
import type { GetEcommerceDashboardResponse, Project, Task } from './types'
import ProjectOverview from './components/ProjectOverview'
import TaskTable from './components/TaskTable'

// Mock data for the task tables as placeholders
const mockTasks: Task[] = [
    {
        id: '1100',
        title: '#1100 Application Demo',
        createdAt: '2025-12-28 13:02',
        deadline: '2025-12-29 13:02'
    },
    {
        id: '1101',
        title: '#1101 F3 Template',
        createdAt: '2025-12-02 10:54',
        deadline: '2025-12-02 18:53'
    },
    {
        id: '1102',
        title: '#1102 Followup With CSB Bank',
        createdAt: '2025-11-20 21:14',
        deadline: '2025-11-21 12:14'
    },
    {
        id: '1103',
        title: '#1103 Followup With JM Financials',
        createdAt: '2025-11-20 21:14',
        deadline: '2025-11-21 11:14'
    }
]

// Mock data for project overview summary cards
const mockProjectOverview: Project = {
    ongoingProject: 24,
    projectCompleted: 15,
    upcomingProject: 7
}

const SalesDashboard = () => {
    const { data, isLoading } = useSWR(
        ['/api/dashboard/ecommerce'],
        () => apiGetEcommerceDashboard<GetEcommerceDashboardResponse>(),
        {
            revalidateOnFocus: false,
            revalidateIfStale: false,
            revalidateOnReconnect: false,
        },
    )

    return (
        <Loading loading={isLoading}>
            {data && (
                <div className="flex flex-col gap-4">
                    {/* Render Overview Component once at the top */}
                    <ProjectOverview data={data.projectOverview || mockProjectOverview} />

                    {/* Render Reusable Task Table component 6 times with different titles */}
                    <div className="grid grid-cols-1 gap-4">
                        <TaskTable
                            title="My Pending Tasks"
                            count={28}
                            data={mockTasks}
                            createTaskRoute="/dashboards/project/tasks/my-pending/create"
                            viewAllRoute="/dashboards/project/tasks/my-pending"
                        />
                        <TaskTable
                            title="My Completed Tasks"
                            count={15}
                            data={mockTasks}
                            createTaskRoute="/dashboards/project/tasks/my-completed/create"
                            viewAllRoute="/dashboards/project/tasks/my-completed"
                        />
                        <TaskTable
                            title="Team Pending Tasks"
                            count={42}
                            data={mockTasks}
                            createTaskRoute="/dashboards/project/tasks/team-pending/create"
                            viewAllRoute="/dashboards/project/tasks/team-pending"
                        />
                        <TaskTable
                            title="Team Completed Tasks"
                            count={30}
                            data={mockTasks}
                            createTaskRoute="/dashboards/project/tasks/team-completed/create"
                            viewAllRoute="/dashboards/project/tasks/team-completed"
                        />
                        <TaskTable
                            title="Review My Tasks"
                            count={8}
                            data={mockTasks}
                            createTaskRoute="/dashboards/project/tasks/review-my/create"
                            viewAllRoute="/dashboards/project/tasks/review-my"
                        />
                        <TaskTable
                            title="Review Team Tasks"
                            count={12}
                            data={mockTasks}
                            createTaskRoute="/dashboards/project/tasks/review-team/create"
                            viewAllRoute="/dashboards/project/tasks/review-team"
                        />
                    </div>
                </div>
            )}
        </Loading>
    )
}

export default SalesDashboard
