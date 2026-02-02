import { useState, useEffect } from 'react'
import AdaptiveCard from '@/components/shared/AdaptiveCard'
import Log from './components/Log'
import TaskHeader from './components/TaskHeader'
import { apiGetLogs } from '@/services/LogService'
import { useNavigate, useLocation } from 'react-router-dom'
import { TbArrowLeft, TbX, TbFilter } from 'react-icons/tb'
import Switcher from '@/components/ui/Switcher'
import Button from '@/components/ui/Button'
import type { GetActivityLogResponse, Activity } from './types'
import Tag from '@/components/ui/Tag'

const ActivityLog = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const [isLoading, setIsLoading] = useState(true)
    const [loadable, setLoadable] = useState(true)
    const [activities, setActivities] = useState<Activity[]>([])
    const [activityIndex, setActivityIndex] = useState(1)
    const [mentionedOnly, setMentionedOnly] = useState(false)
    const [taskDetails, setTaskDetails] = useState<GetActivityLogResponse['taskDetails']>()

    // Get taskNo from state if navigated from TaskTable
    const [filterTaskNo, setFilterTaskNo] = useState<string | null>(location.state?.taskNo || null)

    const getLogs = async (index: number, taskNoFilter: string | null, isMentioned: boolean) => {
        setIsLoading(true)
        try {
            const cleanTaskNo = taskNoFilter ? taskNoFilter.replace(/^#/, '') : undefined

            const resp = await apiGetLogs<
                GetActivityLogResponse,
                { activityIndex: number; taskNo?: string; mentionedOnly: boolean }
            >({
                activityIndex: index,
                taskNo: cleanTaskNo,
                mentionedOnly: isMentioned
            })

            console.log('[ActivityLog] API Response Payload:', resp)

            // Extract the actual data from the wrapped response { success: true, data: { data: [], loadable: boolean, taskDetails: {} } }
            // If the response is wrapped by ApiService/Axios, 'resp' might be the data or the whole response.
            // According to console: { success: true, data: { data: Array(1), loadable: false, taskDetails: {} } }
            const payload = (resp?.data || resp) as any;
            const logEntries = payload?.data;
            const isLoadable = payload?.loadable;
            const details = payload?.taskDetails;

            if (logEntries && Array.isArray(logEntries)) {
                setActivities((prev) => index === 1 ? logEntries : [...prev, ...logEntries])
                setLoadable(isLoadable ?? false)
                if (index === 1 && details) {
                    setTaskDetails(details)
                }
            } else {
                if (index === 1) setActivities([])
                setLoadable(false)
            }
        } catch (error) {
            console.error('Failed to fetch logs:', error)
            if (index === 1) setActivities([])
            setLoadable(false)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        setActivities([])
        setActivityIndex(1)
        getLogs(1, filterTaskNo, mentionedOnly)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterTaskNo, mentionedOnly])

    const handleLoadMore = () => {
        const nextIndex = activityIndex + 1
        setActivityIndex(nextIndex)
        getLogs(nextIndex, filterTaskNo, mentionedOnly)
    }

    const handleClearFilter = () => {
        setFilterTaskNo(null)
        setTaskDetails(undefined)
    }

    return (
        <AdaptiveCard className="border-none shadow-none p-0">
            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* Simplified Internal Header */}
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
                    <h3 className="mb-0 font-bold text-xl text-slate-900 dark:text-white">Activity log</h3>
                    <button
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-600 dark:text-slate-400 font-bold text-sm shadow-sm"
                        onClick={() => navigate(-1)}
                    >
                        <TbArrowLeft className="text-lg" />
                        <span>Back</span>
                    </button>
                </div>

                {/* Task Header */}
                {taskDetails && (
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
                        <TaskHeader task={taskDetails} />
                    </div>
                )}

                {/* Timeline Section */}
                <div className="max-w-[800px]">
                    <Log
                        isLoading={isLoading}
                        loadable={loadable}
                        activities={activities}
                        onLoadMore={handleLoadMore}
                    />
                </div>
            </div>
        </AdaptiveCard>
    )
}

export default ActivityLog
