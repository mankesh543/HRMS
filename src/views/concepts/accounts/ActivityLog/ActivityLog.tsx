import { useState, useEffect } from 'react'
import AdaptiveCard from '@/components/shared/AdaptiveCard'
import Log from './components/Log'
import { apiGetLogs } from '@/services/LogService'
import { useNavigate, useLocation } from 'react-router-dom'
import { TbArrowLeft, TbX } from 'react-icons/tb'
import type { GetActivityLogResponse, Activity } from './types'
import Tag from '@/components/ui/Tag'

const ActivityLog = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const [isLoading, setIsLoading] = useState(true)
    const [loadable, setLoadable] = useState(true)
    const [activities, setActivities] = useState<Activity[]>([])
    const [activityIndex, setActivityIndex] = useState(1)

    // Get taskNo from state if navigated from TaskTable
    const [filterTaskNo, setFilterTaskNo] = useState<string | null>(location.state?.taskNo || null)

    const getLogs = async (index: number, taskNoFilter?: string | null) => {
        setIsLoading(true)
        try {
            const resp = await apiGetLogs<
                GetActivityLogResponse,
                { activityIndex: number; taskNo?: string }
            >({ activityIndex: index, ...(taskNoFilter ? { taskNo: taskNoFilter } : {}) })

            console.log('Activity Log Response:', resp)

            if (resp && resp.data && Array.isArray(resp.data)) {
                setActivities((prevActivities) => index === 1 ? resp.data : [...prevActivities, ...resp.data])
                setLoadable(resp.loadable ?? false)
            } else {
                console.warn('Invalid response structure:', resp)
                setActivities([])
                setLoadable(false)
            }
        } catch (error) {
            console.error('Failed to fetch logs:', error)
            setActivities([])
            setLoadable(false)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        setActivities([])
        setActivityIndex(1)
        const cleanTaskNo = filterTaskNo ? filterTaskNo.replace(/^#/, '') : null
        getLogs(1, cleanTaskNo)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterTaskNo])

    const handleLoadMore = () => {
        const nextIndex = activityIndex + 1
        setActivityIndex(nextIndex)
        const cleanTaskNo = filterTaskNo ? filterTaskNo.replace(/^#/, '') : null
        getLogs(nextIndex, cleanTaskNo)
    }

    const handleClearFilter = () => {
        setFilterTaskNo(null)
    }

    return (
        <div className="flex flex-col gap-4">
            <AdaptiveCard>
                <div className="max-w-[800px] mx-auto">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <h3 className="mb-0">Activity log</h3>
                        <div className="flex items-center gap-3">
                            {filterTaskNo && (
                                <Tag className="bg-primary-subtle text-primary-deep border-none flex items-center gap-2 py-1 px-3">
                                    <span className="font-bold">Showing: {filterTaskNo}</span>
                                    <TbX
                                        className="cursor-pointer hover:text-red-500 transition-colors"
                                        onClick={handleClearFilter}
                                    />
                                </Tag>
                            )}
                            <button
                                className="flex items-center gap-1 cursor-pointer text-slate-500 hover:text-slate-700 transition-all font-semibold"
                                onClick={() => navigate(-1)}
                            >
                                <TbArrowLeft className="text-lg" />
                                <span>Back</span>
                            </button>
                        </div>
                    </div>
                    <Log
                        isLoading={isLoading}
                        loadable={loadable}
                        activities={activities}
                        onLoadMore={handleLoadMore}
                    />
                </div>
            </AdaptiveCard>
        </div>
    )
}

export default ActivityLog
