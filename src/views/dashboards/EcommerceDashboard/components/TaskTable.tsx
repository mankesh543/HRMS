import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Checkbox from '@/components/ui/Checkbox'
import {
    TbPlus,
    TbPencil,
    TbTrash,
    TbChevronLeft,
    TbChevronRight
} from 'react-icons/tb'
import dayjs from 'dayjs'

export type Task = {
    id: string
    title: string
    createdAt: string | number
    deadline: string | number
    checked?: boolean
}

type TaskTableProps = {
    title: string
    data: Task[]
    count: number
}

const TaskTable = ({ title, data, count }: TaskTableProps) => {
    return (
        <Card className="mb-4" bodyClass="p-0 overflow-hidden border-none shadow-sm">
            {/* Header Section - Theme Primary Background */}
            <div className="bg-primary px-4 py-3 flex items-center justify-between gap-4">
                <h5 className="font-bold text-white text-base sm:text-lg">
                    {title} ({count})
                </h5>
                <div className="flex items-center gap-2">
                    <Button
                        size="sm"
                        variant="plain"
                        className="bg-white shadow-sm text-primary hover:bg-gray-50 focus:bg-gray-50"
                        icon={<TbPlus />}
                    />
                </div>
            </div>

            {/* Content Section */}
            <div className="p-3 sm:p-4 bg-white dark:bg-gray-900">
                <div className="flex items-center gap-2 mb-4 px-1">
                    <Checkbox id={`select-all-${title}`} />
                    <label
                        htmlFor={`select-all-${title}`}
                        className="text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer select-none"
                    >
                        Select all
                    </label>
                </div>

                <div className="space-y-3">
                    {data.map((task) => (
                        <div
                            key={task.id}
                            className="flex items-start sm:items-center p-3 bg-[#F8F9FB] dark:bg-gray-800/30 rounded-lg group transition-colors hover:bg-[#F1F5F9] dark:hover:bg-gray-800/50"
                        >
                            {/* Checkbox */}
                            <div className="mr-3 sm:mr-4 pt-1 sm:pt-0">
                                <Checkbox />
                            </div>

                            {/* Task Content Layout */}
                            <div className="flex-grow flex flex-col justify-center min-w-0">
                                {/* Title (Project Theme Font) */}
                                <div className="font-bold text-gray-900 dark:text-gray-100 text-sm sm:text-base leading-tight truncate">
                                    {task.title}
                                </div>

                                {/* Dates Section - Responsive Layout */}
                                <div className="flex flex-col sm:flex-row sm:items-center text-[10px] sm:text-[11px] text-slate-500 font-medium mt-1 gap-y-1 sm:gap-x-4">
                                    <div className="whitespace-nowrap">
                                        Created: {dayjs(task.createdAt).format('DD-MM-YYYY HH:mm')}
                                    </div>
                                    <div className="sm:ml-[15%] lg:ml-[25%] whitespace-nowrap">
                                        Deadline: {dayjs(task.deadline).format('DD-MM-YYYY HH:mm')}
                                    </div>
                                </div>
                            </div>

                            {/* Actions (Far Right) */}
                            <div className="flex items-center gap-1 sm:gap-2 ml-2 sm:ml-4 self-center">
                                <Button
                                    size="sm"
                                    variant="plain"
                                    icon={<TbPencil className="text-red-400 text-lg hover:text-red-600 transition-colors" />}
                                    className="p-1 h-auto w-auto min-h-0 min-w-0"
                                />
                                <Button
                                    size="sm"
                                    variant="plain"
                                    icon={<TbTrash className="text-red-400 text-lg hover:text-red-600 transition-colors" />}
                                    className="p-1 h-auto w-auto min-h-0 min-w-0"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer / Pagination - Dynamic Theme Based */}
            <div className="flex justify-end p-4 pt-0 bg-white dark:bg-gray-900">
                <div className="flex items-center gap-2">
                    <Button
                        size="xs"
                        className="bg-primary-subtle text-primary border-none p-1.5 min-h-0 rounded-md hover:bg-opacity-80 transition-all font-bold"
                        icon={<TbChevronLeft className="text-xl" />}
                    />
                    <Button
                        size="xs"
                        className="bg-primary-subtle text-primary border-none p-1.5 min-h-0 rounded-md hover:bg-opacity-80 transition-all font-bold"
                        icon={<TbChevronRight className="text-xl" />}
                    />
                </div>
            </div>
        </Card>
    )
}

export default TaskTable
