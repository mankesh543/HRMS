/* eslint-disable react-refresh/only-export-components */
import { useState, useEffect } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Tag from '@/components/ui/Tag'
import classNames from '@/utils/classNames'
import isLastChild from '@/utils/isLastChild'
import { TbCircleCheck, TbCircleCheckFilled, TbCalendar } from 'react-icons/tb'
import dayjs from 'dayjs'
import { Link,useNavigate } from 'react-router'
import type { Task } from '../types'


type CurrentTasksProps = {
    data: Task[]
    title?: string
    endpoint?: string
}

export const labelClass: Record<string, string> = {
    'In Progress': 'bg-sky-200 dark:bg-sky-200 dark:text-gray-900',
    Completed: 'bg-emerald-200 dark:bg-emerald-200 dark:text-gray-900',
    Pending: 'bg-amber-200 dark:bg-amber-200 dark:text-gray-900',
    High: 'bg-red-200 dark:bg-red-200 dark:text-gray-900',
    Medium: 'bg-orange-200 dark:bg-orange-200 dark:text-gray-900',
    Low: 'bg-purple-200 dark:bg-purple-200 dark:text-gray-900',
}

const CurrentTasks = ({ data, title ,endpoint}: CurrentTasksProps) => {
    const [tasks, setTasks] = useState<Task[]>([])

    const SHOW_VIEW_ALL_AFTER = 4

    const navigate=useNavigate();

    useEffect(() => {
        if (tasks.length === 0) {
            setTasks(data)
        }
    }, [data, tasks.length])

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
        <Card>
            <div className="flex items-center justify-between">
                <h4>{title}</h4>
                <Link to="/concepts/projects/tasks">
                    <Button asElement="div" size="sm">
                        Add tasks
                    </Button>
                </Link>
            </div>
            <div className="mt-4">
                {tasks.map((task, index) => (
                    <div
                        key={task.id}
                        className={classNames(
                            'flex items-center justify-between py-4 border-gray-200 dark:border-gray-600',
                            !isLastChild(tasks, index) && 'border-b',
                        )}
                    >
                        <div className="flex items-center gap-4">
                            <button
                                className=" text-[26px] cursor-pointer"
                                role="button"
                                onClick={() => handleChange(task.id)}
                            >
                                {task.checked ? (
                                    <TbCircleCheckFilled className="text-primary" />
                                ) : (
                                    <TbCircleCheck className="hover:text-primary" />
                                )}
                            </button>
                            <div>
                                {/* Title (unchanged) */}
                                <div
                                    className={classNames(
                                        'heading-text font-semibold mb-1 leading-snug',
                                        task.checked &&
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
                                                {dayjs(task.createdAt).format(
                                                    'MMM DD',
                                                )}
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
                                                          ).format('MMM DD')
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
                {tasks.length > SHOW_VIEW_ALL_AFTER && (
                    <Button
                        block
                        variant="solid"
                        size="md"
                        className="sm:size-md md:size-lg"
                        onClick={()=>navigate(`${endpoint}`)}
                    >
                        View All
                    </Button>
                )}
            </div>
        </Card>
    )
}

export default CurrentTasks
