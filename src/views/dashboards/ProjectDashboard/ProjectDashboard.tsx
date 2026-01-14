import Loading from '@/components/shared/Loading'
import UpcomingSchedule from './components/UpcomingSchedule'
import CurrentTasks from './components/CurrentTasks'
import Schedule from './components/Schedule'
import ProjectOverview from './components/ProjectOverview'
import { apiGetProjectDashboard } from '@/services/DashboardService'
import useSWR from 'swr'
import { DASHBOARDS_PREFIX_PATH } from '@/constants/route.constant'
import type { GetProjectDashboardResponse } from './types'

const ProjectDashboard = () => {
    const { data, isLoading } = useSWR(
        ['/api/dashboard/project'],
        () => apiGetProjectDashboard<GetProjectDashboardResponse>(),
        {
            revalidateOnFocus: false,
            revalidateIfStale: false,
            revalidateOnReconnect: false,
        },
    )

    const taskPrefix = `${DASHBOARDS_PREFIX_PATH}/project/tasks`

    return (
        <Loading loading={isLoading}>
            {data && (
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col xl:flex-row gap-4">
                        <div className="flex flex-col gap-4 flex-1 xl:max-w-[calc(100%-350px)]">
                            <ProjectOverview data={data.projectOverview} />
                            <Schedule data={data.schedule} />
                        </div>
                        <div>
                            <UpcomingSchedule />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        <div className="md:col-span-1 xl:col-span-1 order-1">
                            <CurrentTasks 
                                data={data.currentTasks} 
                                title='My Pending Task'
                                endpoint={`${taskPrefix}/my-pending`} 
                            />
                        </div>
                        <div className="md:col-span-1 xl:col-span-1 order-2 xl:order-3">
                            <CurrentTasks 
                                data={data.currentTasks} 
                                title='Team Pending Task' 
                                endpoint={`${taskPrefix}/team-pending`}
                            />
                        </div>
                        <div className="md:col-span-2 xl:col-span-1 order-3 xl:order-2">
                            <CurrentTasks 
                                data={data.currentTasks} 
                                title='My Completed Tasks' 
                                endpoint={`${taskPrefix}/my-completed`}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        <div className="md:col-span-1 xl:col-span-1 order-1">
                            <CurrentTasks 
                                data={data.currentTasks} 
                                title='Team Completed Tasks' 
                                endpoint={`${taskPrefix}/team-completed`}
                            />
                        </div>
                        <div className="md:col-span-1 xl:col-span-1 order-2 xl:order-3">
                            <CurrentTasks 
                                data={data.currentTasks} 
                                title='Review My Task' 
                                endpoint={`${taskPrefix}/review-my`}
                            />
                            
                        </div>
                        <div className="md:col-span-2 xl:col-span-1 order-3 xl:order-2">
                            <CurrentTasks 
                                data={data.currentTasks} 
                                title='Review Team Task' 
                                endpoint={`${taskPrefix}/review-team`}
                            />
                        </div>
                    </div>
                </div>
            )}
        </Loading>
    )
}

export default ProjectDashboard
