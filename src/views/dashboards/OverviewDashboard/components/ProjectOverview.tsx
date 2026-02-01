import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import classNames from '@/utils/classNames'
import { Link } from 'react-router'
import { LuCalendarClock  } from 'react-icons/lu'
import { PiWarningBold ,PiUsersBold     } from 'react-icons/pi'
import { HiOutlineClipboardCheck } from "react-icons/hi";
import { Project } from '../types'
import type { ReactNode } from 'react'

type StatisticCardProps = {
    title: string
    icon: ReactNode
    className: string
    value: number
}

type ProjectOverviewProps = {
    data: Project
}

const StatisticCard = ({
    title,
    className,
    icon,
    value,
}: StatisticCardProps) => {
    return (
        <div
            className={classNames(
                'rounded-2xl p-4 flex flex-col justify-center',
                className,
            )}
        >
            <div className="flex justify-between items-center relative">
                <div>
                    <div className="mb-4 text-gray-900 font-bold">{title}</div>
                    <h1 className="mb-1 text-gray-900">{value}</h1>
                </div>
                <div
                    className={
                        'flex items-center justify-center min-h-12 min-w-12 max-h-12 max-w-12 bg-gray-900 text-white rounded-full text-2xl'
                    }
                >
                    {icon}
                </div>
            </div>
        </div>
    )
}

const ProjectOverview = ({ data }: ProjectOverviewProps) => {
    return (
        <Card>
            <div className="flex items-center justify-between">
                <h4>Overview</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 rounded-2xl mt-4">
                <StatisticCard
                    title="Critical"
                    className="bg-sky-100 dark:bg-sky/75"
                    value={data.criticalProject || 0}
                    icon={<PiWarningBold  size={30}  />}
                />
                <StatisticCard
                    title="My Pending"
                    className="bg-purple-100 dark:bg-purple/75"
                    value={data.upcomingProject}
                    icon={<LuCalendarClock />}
                />
                <StatisticCard
                    title="Team Pending"
                    className="bg-emerald-100 dark:bg-emerald/75"
                    value={data.projectCompleted}
                    icon={<PiUsersBold   />}
                />
                <StatisticCard
                    title="Review Pending"
                    className="bg-[#ffedd5] dark:bg-[#fbbf24]/75"
                    value={data.totalProject}
                    icon={<HiOutlineClipboardCheck />}
                />
            </div>
        </Card>
    )
}

export default ProjectOverview
