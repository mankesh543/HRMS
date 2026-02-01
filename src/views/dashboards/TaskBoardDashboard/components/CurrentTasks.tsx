/* eslint-disable react-refresh/only-export-components */
import { useState, useEffect } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Tag from '@/components/ui/Tag'
import classNames from '@/utils/classNames'
import isLastChild from '@/utils/isLastChild'
import { TbCircleCheck, TbCircleCheckFilled, TbCalendar } from 'react-icons/tb'
import dayjs from 'dayjs'
import { useNavigate } from 'react-router'
import type { Task } from '../types'

type CurrentTasksProps = {
    data: Task[]
    title?: string
    endpoint?: string
    isCompletedView?: boolean
}

export const labelClass: Record<string, string> = {
    'In Progress': 'bg-sky-200 dark:bg-sky-200 dark:text-gray-900',
    Completed: 'bg-emerald-200 dark:bg-emerald-200 dark:text-gray-900',
    Pending: 'bg-amber-200 dark:bg-amber-200 dark:text-gray-900',
    Critical: 'bg-[#8c62ff] tag border-gray-100 dark:border-gray-700',
    High: 'tag border-gray-100 dark:border-gray-700 bg-emerald-200 dark:bg-emerald-200 text-gray-900 dark:text-gray-900',
    Low: 'bg-purple-200 dark:bg-purple-200 tag border-gray-100 dark:border-gray-700 text-gray-900 dark:text-gray-900',
    Medium: 'tag border-gray-100 dark:border-gray-700 bg-red-200 dark:bg-red-200 text-gray-900 dark:text-gray-900',
}

const CurrentTasks = ({
    data,
    title,
    endpoint,
    isCompletedView,
}: CurrentTasksProps) => {
    const [tasks, setTasks] = useState<Task[]>([])

    const SHOW_VIEW_ALL_AFTER = 4

    const navigate = useNavigate()

    useEffect(() => {
        setTasks(data)
    }, [data])

    const handleChange = (taskId: string) => {
        const newTasks = structuredClone(tasks).map((task) => {
            if (task.id === taskId) {
                task.checked = !task.checked
            }
            return task
        })
        setTasks(newTasks)
    }

    return (
        <Card className="h-full flex flex-col">
            <div className="flex items-center justify-between">
                <h4>{title}</h4>
            </div>
            <div className="mt-4 flex-1 flex flex-col">
                {tasks.length > 0 ? (
                    <>
                        {tasks
                            .slice(0, SHOW_VIEW_ALL_AFTER)
                            .map((task, index, arr) => (
                                <div
                                    key={task.id}
                                    className={classNames(
                                        'flex items-center justify-between py-4 border-gray-200 dark:border-gray-600',
                                        !isLastChild(arr, index) && 'border-b',
                                    )}
                                >
                                    <div className="flex items-center gap-4">
                                        <button
                                            className=" text-[26px] cursor-pointer"
                                            role="button"
                                            onClick={() =>
                                                handleChange(task.id)
                                            }
                                        >
                                            {isCompletedView || task.checked ? (
                                                <TbCircleCheckFilled className="text-primary" />
                                            ) : (
                                                <TbCircleCheck className="hover:text-primary" />
                                            )}
                                        </button>
                                        <div>
                                            {/* Title */}
                                            <div
                                                className={classNames(
                                                    'heading-text font-semibold mb-1 leading-snug',
                                                    (isCompletedView ||
                                                        (task.checked &&
                                                            !title
                                                                ?.toLowerCase()
                                                                .includes(
                                                                    'pending',
                                                                ) &&
                                                            !title
                                                                ?.toLowerCase()
                                                                .includes(
                                                                    'review',
                                                                ))) &&
                                                        'line-through opacity-50',
                                                )}
                                            >
                                                {task.name}
                                            </div>

                                            {/* Meta */}
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] sm:text-xs text-gray-500">
                                                {/* Created */}
                                                <div className="flex items-center gap-1.5 whitespace-nowrap">
                                                    <TbCalendar className="text-sm opacity-50" />
                                                    <span className="tracking-wide">
                                                        Created
                                                        <span className="ml-1 font-medium text-gray-700 dark:text-gray-300">
                                                            {dayjs(
                                                                task.createdAt,
                                                            ).format('MMM DD')}
                                                        </span>
                                                    </span>
                                                </div>
                                                <div className="flex gap-1">
                                                    {/* Divider */}
                                                    <span className="hidden sm:inline opacity-30">
                                                        •
                                                    </span>

                                                    {/* Due */}
                                                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                                                        <span className="tracking-wide">
                                                            Due
                                                            <span className="ml-1 font-semibold text-gray-900 dark:text-gray-100">
                                                                {task.dueDate
                                                                    ? dayjs(
                                                                          task.dueDate,
                                                                      ).format(
                                                                          'MMM DD',
                                                                      )
                                                                    : '-'}
                                                            </span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <Tag
                                            className={`mr-2 rtl:ml-2 mb-2 ${
                                                task.priority
                                                    ? labelClass[task.priority]
                                                    : ''
                                            }`}
                                        >
                                            {task.priority}
                                        </Tag>
                                    </div>
                                </div>
                            ))}
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center py-10">
                        <span className="text-gray-400 font-medium">
                            No record found
                        </span>
                    </div>
                )}
                <div className="mt-auto pt-4">
                    {tasks.length > SHOW_VIEW_ALL_AFTER && (
                        <Button
                            block
                            variant="solid"
                            size="md"
                            className="sm:size-md md:size-lg"
                            onClick={() => navigate(`${endpoint}`)}
                        >
                            View All
                        </Button>
                    )}
                </div>
            </div>
        </Card>
    )
}

export default CurrentTasks
