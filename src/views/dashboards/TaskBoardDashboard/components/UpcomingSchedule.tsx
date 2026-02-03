import { useState, useMemo } from 'react'
import Card from '@/components/ui/Card'
import Calendar from '@/components/ui/Calendar'
import Button from '@/components/ui/Button'
import ScrollBar from '@/components/ui/ScrollBar'
import classNames from '@/utils/classNames'
import dayjs from 'dayjs'
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore'
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter'
import { useNavigate } from 'react-router-dom'
import { WORKSPACE_PREFIX_PATH } from '@/constants/route.constant'
import type { Task } from '../types'
import { labelClass } from './CurrentTasks'
import { Tag } from '@/components/ui'

dayjs.extend(isSameOrBefore)
dayjs.extend(isSameOrAfter)

type UpcomingScheduleProps = {
    data?: Task[]
    className?: string
}

const UpcomingSchedule = ({ data = [], className }: UpcomingScheduleProps) => {
    const [selectedDate, setSelectedDate] = useState<Date>(dayjs().toDate())
    const navigate = useNavigate()

    const tasksForDate = useMemo(() => {
        return data.filter((task) => {
            if (!task.dueDate) return false
            if (dayjs(selectedDate).isSame(dayjs(), 'day')) {
                return dayjs(task.dueDate).isSameOrBefore(selectedDate, 'day')
            }
            return dayjs(task.dueDate).isSame(selectedDate, 'day')
        })
    }, [data, selectedDate])

    const displayTasks = tasksForDate.slice(0, 4)
    const hasMore = tasksForDate.length > 4

    const handleViewAll = () => {
        navigate(
            `${WORKSPACE_PREFIX_PATH}/tasks?viewMode=MY_PENDING&taskStatus=Pending`,
        )
    }

    return (
        <Card className={className}>
            <div className="flex flex-col h-full">
                <div className="flex justify-center items-center mx-auto w-full max-w-[280px]">
                    <Calendar
                        value={selectedDate}
                        onChange={(val) => {
                            if (val) setSelectedDate(val)
                        }}
                    />
                </div>
                <div className="flex flex-col flex-1 min-h-0">
                    <div className="my-6">
                        <h5 className="mb-4">
                            {dayjs(selectedDate).isSame(dayjs(), 'day')
                                ? 'Tasks for Today'
                                : `Tasks for ${dayjs(selectedDate).format('DD MMM')}`}
                        </h5>
                    </div>
                    <div className="w-full">
                        <ScrollBar className="overflow-y-auto h-[200px] xl:max-w-[280px] pr-2">
                            <div className="flex flex-col gap-4">
                                {displayTasks.length > 0 ? (
                                    displayTasks.map((task) => (
                                        <div
                                            key={task.id}
                                            className="flex justify-between items-start py-1 border-b border-gray-100 dark:border-gray-700 last:border-0 pb-3"
                                        >
                                            <div className="flex flex-col gap-1 max-w-[70%]">
                                                <div
                                                    className="font-bold heading-text text-sm truncate"
                                                    title={task.name}
                                                >
                                                    {task.taskNo
                                                        ? `${task.taskNo} `
                                                        : ''}
                                                    {task.name}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Tag
                                                        className={`mr-2 rtl:ml-2 mb-2 ${task.priority
                                                            ? labelClass[
                                                            task
                                                                .priority
                                                            ]
                                                            : ''
                                                            }`}
                                                    >
                                                        {task.priority}
                                                    </Tag>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className="font-semibold text-xs text-gray-900 dark:text-gray-100">
                                                    {dayjs(task.dueDate).format(
                                                        'hh:mm A',
                                                    )}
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
                            <div className="mt-4 pt-2 border-t border-gray-100 dark:border-gray-700">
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
