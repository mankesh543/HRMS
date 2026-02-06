import Avatar from '@/components/ui/Avatar'
import Tag from '@/components/ui/Tag'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import dayjs from 'dayjs'
import { TbCalendar, TbClock, TbUser, TbFile, TbMessage2 } from 'react-icons/tb'
import { downloadFile } from '@/utils/downloadFile'
import { formatTaskFileName } from '@/utils/taskFileName'
import type { GetActivityLogResponse } from '../types'

type TaskHeaderProps = {
    task: GetActivityLogResponse['taskDetails']
}

const TaskHeader = ({ task }: TaskHeaderProps) => {
    if (!task) return null

    const statusColor: Record<string, string> = {
        'Pending': 'bg-amber-100 text-amber-600',
        'Review Pending': 'bg-blue-100 text-blue-600',
        'Completed': 'bg-emerald-100 text-emerald-600',
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-slate-400 capitalize tracking-wider">
                            Task #{task.taskNo?.replace(/^#/, '')}
                        </span>
                        <Tag className={`${statusColor[task.taskStatus] || statusColor.Pending} border-none font-bold`}>
                            {task.taskStatus === 'Review Pending' ? 'In Review' : task.taskStatus}
                        </Tag>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                        {task.taskTitle}
                    </h2>
                    {task.project && (
                        <p className="text-slate-500 font-medium text-sm">Project: {task.project.projectName}</p>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 capitalize mr-1">Priority:</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{task.priority}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
                <div className="flex flex-col gap-1">
                    <p className="text-[11px] font-bold text-slate-400 capitalize tracking-tight">Assigned To</p>
                    <div className="flex items-center gap-2">
                        <Avatar size={20} src={task.assignee?.avatar || task.targetTeam?.avatar} shape="circle" />
                        <span className="font-bold text-slate-700 dark:text-slate-200 text-[13px]">
                            {task.assignee?.teamName || task.targetTeam?.teamName || task.targetGroup?.groupName || 'Unassigned'}
                        </span>
                    </div>
                </div>

                <div className="flex flex-col gap-1">
                    <p className="text-[11px] font-bold text-slate-400 capitalize tracking-tight">Created By</p>
                    <div className="flex items-center gap-2">
                        <Avatar size={20} src={task.creator?.avatar} shape="circle" />
                        <span className="font-bold text-slate-700 dark:text-slate-200 text-[13px]">
                            {task.creator?.teamName}
                        </span>
                    </div>
                </div>

                <div className="flex flex-col gap-1">
                    <p className="text-[11px] font-bold text-slate-400 capitalize tracking-tight">Created On</p>
                    <p className="font-bold text-slate-700 dark:text-slate-200 text-[13px]">
                        {dayjs(task.createdTime).format('DD MMM, YYYY')}
                    </p>
                </div>

                <div className="flex flex-col gap-1">
                    <p className="text-[11px] font-bold text-slate-400 capitalize tracking-tight">Deadline</p>
                    <p className="font-bold text-slate-700 dark:text-slate-200 text-[13px]">
                        {task.deadline ? dayjs(task.deadline).format('DD MMM, YYYY') : 'No deadline'}
                    </p>
                </div>
            </div>

            {(task.document || task.remarkChat) && (
                <div className="flex flex-col gap-4 mt-2">
                    {task.document && (
                        <div className="flex flex-col gap-2">
                            <p className="text-[11px] font-bold text-slate-400 capitalize tracking-tight">Attachments</p>
                            <div className="flex flex-wrap gap-2">
                                {task.document.split(',').map((doc, i) => {
                                    const fileName = formatTaskFileName(doc, `Document ${i + 1}`)
                                    return (
                                        <button
                                            key={i}
                                            type="button"
                                            className="inline-flex items-center gap-1 text-primary text-[11px] font-bold hover:underline bg-primary-subtle px-2 py-1 rounded cursor-pointer"
                                            onClick={() => downloadFile(doc, fileName)}
                                        >
                                            <TbFile /> {fileName}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                    {task.remarkChat && (
                        <div className="flex flex-col gap-1">
                            <p className="text-[11px] font-bold text-slate-400 capitalize tracking-tight">Latest Remark</p>
                            <p className="text-[13px] text-slate-600 dark:text-slate-400 italic">
                                "{task.remarkChat}"
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default TaskHeader
