import { useState, useMemo } from 'react'
import Card from '@/components/ui/Card'
import Calendar from '@/components/ui/Calendar'
import Button from '@/components/ui/Button'
import ScrollBar from '@/components/ui/ScrollBar'
import { isToday } from '../utils'
import classNames from '@/utils/classNames'
import dayjs from 'dayjs'
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore'
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter'
import { useNavigate } from 'react-router-dom'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'
import type { Task } from '../types'
import Tag from '@/components/ui/Tag'

dayjs.extend(isSameOrBefore)
dayjs.extend(isSameOrAfter)

type UpcomingScheduleProps = {
    data?: Task[]
}

const UpcomingSchedule = ({ data = [] }: UpcomingScheduleProps) => {
    const [selectedDate, setSelectedDate] = useState<Date>(dayjs().toDate())
    const navigate = useNavigate()

    const tasksForDate = useMemo(() => {
        return data.filter((task) => {
            if (!task.dueDate) return false
            if (isToday(selectedDate)) {
                return dayjs(task.dueDate).isSameOrBefore(selectedDate, 'day')
            }
            return dayjs(task.dueDate).isSame(selectedDate, 'day')
        })
    }, [data, selectedDate])

    const displayTasks = tasksForDate.slice(0, 4)
    const hasMore = tasksForDate.length > 4

    const handleViewAll = () => {
        navigate(`${CONCEPTS_PREFIX_PATH}/tasks?viewMode=MY_PENDING&taskStatus=Pending`)
    }

    const priorityColors: Record<string, string> = {
        High: 'text-red-500 bg-red-100 dark:bg-red-500/20 dark:text-red-100',
        Medium: 'text-orange-500 bg-orange-100 dark:bg-orange-500/20 dark:text-orange-100',
        Low: 'text-green-500 bg-green-100 dark:bg-green-500/20 dark:text-green-100',
    }

    return (
        <Card>
            <div className="flex flex-col md:flex-row xl:flex-col md:gap-10 xl:gap-0">
                <div className="flex items-center mx-auto w-[280px]">
                    <Calendar
                        value={selectedDate}
                        onChange={(val) => {
                            if (val) setSelectedDate(val)
                        }}
                    />
                </div>
                <div className="w-full">
                    <div className="my-6">
                        <h5 className="mb-4">
                            {isToday(selectedDate)
                                ? 'Tasks for Today'
                                : `Tasks for ${dayjs(selectedDate).format('DD MMM')}`}
                        </h5>
                    </div>
                    <div className="w-full">
                        <ScrollBar className="overflow-y-auto h-[280px] xl:max-w-[280px] pr-2">
                            <div className="flex flex-col gap-4">
                                {displayTasks.length > 0 ? (
                                    displayTasks.map((task) => (
                                        <div key={task.id} className="flex justify-between items-start py-1 border-b border-gray-100 dark:border-gray-700 last:border-0 pb-3">
                                            <div className="flex flex-col gap-1 max-w-[70%]">
                                                <div className="font-bold heading-text text-sm truncate" title={task.name}>
                                                    {task.taskNo ? `${task.taskNo} ` : ''}{task.name}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className={classNames(
                                                        "text-xs px-2 py-0.5 rounded font-semibold",
                                                        priorityColors[task.priority || 'Medium'] || priorityColors.Medium
                                                    )}>
                                                        {task.priority || 'Medium'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className="font-semibold text-xs text-gray-900 dark:text-gray-100">
                                                    {dayjs(task.dueDate).format('hh:mm A')}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center text-gray-400 py-4">
                                        No pending tasks
                                    </div>
                                )}
                            </div>
                        </ScrollBar>
                        {hasMore && (
                            <div className="mt-4">
                                <Button
                                    size="sm"
                                    variant="solid"
                                    block
                                    onClick={handleViewAll}
                                >
                                    View All
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Card>
    )
}

export default UpcomingSchedule

