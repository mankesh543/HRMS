import { useState, useEffect, useMemo } from 'react'
import AdaptiveCard from '@/components/shared/AdaptiveCard'
import Log from './components/Log'
import LogAction from './components/LogAction'
import { apiGetLogs } from '@/services/LogService'
import { useNavigate, useLocation } from 'react-router-dom'
import { TbArrowLeft, TbX } from 'react-icons/tb'
import Button from '@/components/ui/Button'
import {
    UPDATE_TASK,
    COMMENT,
    COMMENT_MENTION,
    ASSIGN_TASK,
    ADD_TAGS_TO_TASK,
    ADD_FILES_TO_TASK,
    CREATE_TASK,
} from '@/components/view/Activity/constants'
import type { GetActivityLogResponse, Activity } from './types'
import Tag from '@/components/ui/Tag'

const defaultSelectedType = [
    UPDATE_TASK,
    COMMENT,
    COMMENT_MENTION,
    ASSIGN_TASK,
    ADD_TAGS_TO_TASK,
    ADD_FILES_TO_TASK,
    CREATE_TASK,
]

const ActivityLog = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const [isLoading, setIsLoading] = useState(false)
    const [loadable, seLoadable] = useState(true)
    const [activities, setActivities] = useState<Activity[]>([])
    const [activityIndex, setActivityIndex] = useState(1)
    const [showMentionedOnly, setShowMentionedOnly] = useState(false)
    const [selectedType, setSelectedType] =
        useState<string[]>(defaultSelectedType)

    // Get taskNo from state if navigated from TaskTable
    const [filterTaskNo, setFilterTaskNo] = useState<string | null>(location.state?.taskNo || null)

    const getLogs = async (index: number) => {
        setIsLoading(true)
        const resp = await apiGetLogs<
            GetActivityLogResponse,
            { activityIndex: number }
        >({ activityIndex: index })
        setActivities((prevActivities) => [...prevActivities, ...resp.data])
        seLoadable(resp.loadable)
        setIsLoading(false)
    }

    useEffect(() => {
        getLogs(activityIndex)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const filteredActivities = useMemo(() => {
        if (!filterTaskNo) return activities

        return activities.map(day => ({
            ...day,
            events: day.events.filter(event => event.taskNo === filterTaskNo)
        })).filter(day => day.events.length > 0)
    }, [activities, filterTaskNo])

    const handleFilterChange = (selected: string) => {
        setShowMentionedOnly(false)
        if (selectedType.includes(selected)) {
            setSelectedType((prevData) =>
                prevData.filter((prev) => prev !== selected),
            )
        } else {
            setSelectedType((prevData) => [...prevData, ...[selected]])
        }
    }

    const handleLoadMore = () => {
        setActivityIndex((prevIndex) => prevIndex + 1)
        getLogs(activityIndex + 1)
    }

    const handleCheckboxChange = (bool: boolean) => {
        setShowMentionedOnly(bool)
        if (bool) {
            setSelectedType([COMMENT_MENTION])
        } else {
            setSelectedType(defaultSelectedType)
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <button
                    className="flex items-center gap-1 cursor-pointer text-slate-500 hover:text-slate-700 transition-all font-semibold"
                    onClick={() => navigate(-1)}
                >
                    <TbArrowLeft className="text-lg" />
                    <span>Back</span>
                </button>
                {filterTaskNo && (
                    <Tag className="bg-primary-subtle text-primary-deep border-none flex items-center gap-2 py-1 px-3">
                        <span className="font-bold">Showing history for: {filterTaskNo}</span>
                        <TbX
                            className="cursor-pointer hover:text-red-500 transition-colors"
                            onClick={() => setFilterTaskNo(null)}
                        />
                    </Tag>
                )}
            </div>

            <AdaptiveCard>
                <div className="max-w-[800px] mx-auto">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <h3 className="mb-0">Activity log</h3>
                        <LogAction
                            selectedType={selectedType}
                            showMentionedOnly={showMentionedOnly}
                            onFilterChange={handleFilterChange}
                            onCheckboxChange={handleCheckboxChange}
                        />
                    </div>
                    <Log
                        isLoading={isLoading}
                        loadable={loadable}
                        activities={filteredActivities}
                        filter={selectedType}
                        onLoadMore={handleLoadMore}
                    />
                </div>
            </AdaptiveCard>
        </div>
    )
}

export default ActivityLog
