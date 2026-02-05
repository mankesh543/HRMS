import { TbFile } from 'react-icons/tb'
import { downloadFile } from '@/utils/downloadFile'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import Tag from '@/components/ui/Tag'
import classNames from 'classnames'
import ReactHtmlParser from 'html-react-parser'
import isLastChild from '@/utils/isLastChild'
import dayjs from 'dayjs'
import { formatTaskFileName } from '@/utils/taskFileName'
import {
    UPDATE_TASK,
    COMMENT,
    ADD_TAGS_TO_TASK,
    ADD_FILES_TO_TASK,
    CREATE_TASK,
    COMMENT_MENTION,
    ASSIGN_TASK,
} from './constants'
import type { CommonProps } from '@/@types/common'
import type { HTMLReactParserOptions } from 'html-react-parser'

type ActivityEventProps = {
    data: {
        type: string
        dateTime: number
        taskNo?: string
        status?: number | string
        userName: string
        userImg?: string
        comment?: string
        tags?: string[]
        files?: string[]
        assignee?: string
    }
    compact?: boolean
}

const taskStatus: Record<
    string,
    {
        label: string
        bgClass: string
        textClass: string
    }
> = {
    Completed: {
        label: 'Completed',
        bgClass: 'bg-emerald-500',
        textClass: 'text-emerald-500',
    },
    'Review Pending': {
        label: 'In Review',
        bgClass: 'bg-blue-500',
        textClass: 'text-blue-500',
    },
    Pending: {
        label: 'Pending',
        bgClass: 'bg-amber-500',
        textClass: 'text-amber-500',
    },
}

// Fallback status for unknown values
const getStatusInfo = (status: any) => {
    if (typeof status === 'number') {
        const map: Record<number, string> = { 0: 'Completed', 1: 'Review Pending', 2: 'Pending' }
        return taskStatus[map[status]] || taskStatus.Pending
    }
    return taskStatus[status] || taskStatus.Pending
}

const taskLabelColors: Record<string, string> = {
    'Priority': 'bg-rose-500',
    'Requirement': 'bg-blue-500',
    'Follow up': 'bg-amber-400',
    'Urgent': 'bg-indigo-500',
}

const UnixDateTime = ({ value }: { value: number }) => {
    return <>{dayjs.unix(value).format('hh:mm A')}</>
}

const HighlightedText = ({ children, className }: CommonProps) => {
    return (
        <span className={classNames('font-bold heading-text', className)}>
            {children}
        </span>
    )
}

const ActivityEvent = ({ data }: ActivityEventProps) => {
    const options: HTMLReactParserOptions = {
        replace: (node: any) => {
            if (node.type === 'tag' && node?.name === 'strong') {
                return (
                    <span key={node?.children[0]?.data} className="font-bold text-slate-900">
                        {node?.children[0]?.data}
                    </span>
                )
            }
            return node.data
        },
    }

    const Entity = ({ children }: { children: React.ReactNode }) => (
        <span className="font-bold text-slate-900 leading-none">{children}</span>
    )

    const Action = ({ children }: { children: React.ReactNode }) => (
        <span className="text-slate-400 mx-1 leading-none">{children}</span>
    )

    const Time = ({ value }: { value: number }) => (
        <span className="text-slate-400 ml-2 text-xs font-medium capitalize tracking-tighter self-center">
            <UnixDateTime value={value} />
        </span>
    )

    const formatTaskNo = (no?: string) => {
        if (!no) return 'Task';
        const digits = no.replace(/\D/g, '');
        return digits ? `#${digits}` : no;
    }

    const FileList = ({ files }: { files?: string[] }) => {
        if (!files || files.length === 0) return null;
        return (
            <div className="flex flex-wrap gap-2 mt-2">
                {files.map((file, index) => {
                    const fileName = formatTaskFileName(file, `Document ${index + 1}`)
                    return (
                        <div
                            key={file + index}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-sm transition-all hover:bg-slate-50 cursor-pointer"
                            onClick={() => downloadFile(file, fileName)}
                        >
                            <TbFile className="text-slate-400 text-base" />
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 max-w-[150px] truncate">
                                {fileName}
                            </span>
                        </div>
                    )
                })}
            </div>
        )
    }

    const RemarkCard = ({ comment, files }: { comment?: string, files?: string[] }) => {
        if (!comment && (!files || files.length === 0)) return null;
        return (
            <div className="mt-2">
                <Card
                    bordered={false}
                    className="bg-slate-50 dark:bg-slate-800/40 shadow-none rounded-[1.25rem]"
                    bodyClass="p-4"
                >
                    {comment && (
                        <div className="text-slate-500 text-[13.5px] leading-relaxed">
                            {ReactHtmlParser(comment, options)}
                        </div>
                    )}
                    <FileList files={files} />
                </Card>
            </div>
        )
    }

    switch (data.type) {
        case UPDATE_TASK:
            return (
                <div className="flex items-center flex-wrap gap-y-1 text-[13.5px]">
                    <Entity>{data.userName}</Entity>
                    <Action>has change</Action>
                    <Entity>{formatTaskNo(data.taskNo)}</Entity>
                    <Action>status to</Action>
                    <span className="inline-flex items-center gap-1.5 mr-auto">
                        <Badge className={getStatusInfo(data.status).bgClass} />
                        <Entity>{getStatusInfo(data.status).label}</Entity>
                    </span>
                    <Time value={data.dateTime} />
                </div>
            )
        case COMMENT:
            return (
                <div className="flex flex-col gap-1">
                    <p className="flex items-center flex-wrap text-[13.5px]">
                        <Entity>{data.userName}</Entity>
                        <Action>comment on your</Action>
                        <Entity>Post</Entity>
                        <Time value={data.dateTime} />
                    </p>
                    <RemarkCard comment={data.comment} files={data.files} />
                </div>
            )
        case COMMENT_MENTION:
            return (
                <div className="flex flex-col gap-1">
                    <p className="flex items-center flex-wrap text-[13.5px]">
                        <Entity>{data.userName}</Entity>
                        <Action>mentioned you in a comment</Action>
                        <Entity>Post</Entity>
                        <Time value={data.dateTime} />
                    </p>
                    <RemarkCard comment={data.comment} files={data.files} />
                </div>
            )
        case ADD_TAGS_TO_TASK:
            return (
                <div className="flex items-center flex-wrap gap-y-1 text-[13.5px]">
                    <Entity>{data.userName}</Entity>
                    <Action>added tags</Action>
                    <div className="flex items-center gap-3">
                        {data?.tags?.map((label, index) => (
                            <span key={label + index} className="flex items-center gap-1.5">
                                <Badge className={taskLabelColors[label] || 'bg-slate-400'} />
                                <Entity>{label}</Entity>
                            </span>
                        ))}
                    </div>
                    <Time value={data.dateTime} />
                </div>
            )
        case ADD_FILES_TO_TASK:
            return (
                <div className="flex flex-col gap-1">
                    <div className="flex items-center flex-wrap gap-y-1 text-[13.5px]">
                        <Entity>{data.userName}</Entity>
                        <Action>added documents to</Action>
                        <Entity>{formatTaskNo(data.taskNo)}</Entity>
                        <Time value={data.dateTime} />
                    </div>
                    <FileList files={data.files} />
                </div>
            )
        case ASSIGN_TASK:
            return (
                <div className="flex items-center flex-wrap gap-y-1 text-[13.5px]">
                    <Entity>{data.userName}</Entity>
                    <Action>assigned task</Action>
                    <Entity>{formatTaskNo(data.taskNo)}</Entity>
                    <Action>to</Action>
                    <Entity>{data.assignee}</Entity>
                    <Time value={data.dateTime} />
                </div>
            )
        case CREATE_TASK:
            return (
                <div className="flex flex-col gap-1">
                    <div className="flex items-center flex-wrap gap-y-1 text-[13.5px]">
                        <Entity>{data.userName}</Entity>
                        <Action>has created task</Action>
                        <Entity>{formatTaskNo(data.taskNo)}</Entity>
                        <Time value={data.dateTime} />
                    </div>
                    <RemarkCard comment={data.comment} files={data.files} />
                </div>
            )
        default:
            return (
                <div className="flex items-center flex-wrap gap-y-1 text-[13.5px]">
                    <Entity>{data.userName || 'System'}</Entity>
                    <Action>{data.comment || 'performed an action'}</Action>
                    {data.taskNo && (
                        <Entity>{formatTaskNo(data.taskNo)}</Entity>
                    )}
                    <Time value={data.dateTime} />
                </div>
            )
    }
}

export default ActivityEvent
