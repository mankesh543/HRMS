import Timeline from '@/components/ui/Timeline'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import { ActivityAvatar, ActivityEvent } from '@/components/view/Activity'
import isEmpty from 'lodash/isEmpty'
import dayjs from 'dayjs'
import { useMemo } from 'react'
import type { Activity } from '../types'

type LogProps = {
    onLoadMore: () => void
    isLoading: boolean
    loadable: boolean
    activities: Activity[]
}

const Log = ({ activities, loadable, isLoading, onLoadMore }: LogProps) => {
    // Show loading spinner on initial load
    if (isLoading && activities.length === 0) {
        return (
            <div className="flex justify-center items-center py-16">
                <Spinner size={40} />
            </div>
        )
    }

    // Flatten all events with their date labels embedded
    const flatEvents = useMemo(() => {
        const result: Array<{
            event: any
            key: string
            dateLabel?: string
            isFirst: boolean
            isLast: boolean
        }> = []
        let eventIndex = 0
        const totalEvents = activities.reduce(
            (sum, log) => sum + (log.events?.length || 0),
            0,
        )

        activities.forEach((log, logIndex) => {
            if (log.events && log.events.length > 0) {
                const dateLabel = dayjs.unix(log.date).format('dddd, DD MMMM')
                log.events.forEach((event, idx) => {
                    result.push({
                        event,
                        key: `${log.id}-${event.type}-${idx}`,
                        dateLabel: idx === 0 ? dateLabel : undefined, // Only first event of each date gets the label
                        isFirst: eventIndex === 0,
                        isLast: eventIndex === totalEvents - 1,
                    })
                    eventIndex++
                })
            }
        })
        return result
    }, [activities])

    return (
        <div>
            {activities.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                    No activity logs found
                </div>
            ) : (
                <Timeline className="activity-timeline">
                    {flatEvents.map((item) => (
                        <Timeline.Item
                            key={item.key}
                            media={<ActivityAvatar data={item.event} />}
                        >
                            <div className="mt-0.5">
                                {item.dateLabel && (
                                    <div className="font-bold text-xs text-slate-400 capitalize tracking-widest mb-2">
                                        {item.dateLabel}
                                    </div>
                                )}
                                <ActivityEvent data={item.event} />
                            </div>
                        </Timeline.Item>
                    ))}
                </Timeline>
            )}
            <div className="text-center mt-6">
                {activities.length > 0 && (
                    <Button loading={isLoading} onClick={onLoadMore} disabled={!loadable}>
                        {loadable ? 'Load More' : 'No More Activity'}
                    </Button>
                )}
            </div>
        </div>
    )
}

export default Log
