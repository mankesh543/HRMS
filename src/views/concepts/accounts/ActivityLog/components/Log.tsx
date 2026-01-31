import Timeline from '@/components/ui/Timeline'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import { ActivityAvatar, ActivityEvent } from '@/components/view/Activity'
import isEmpty from 'lodash/isEmpty'
import dayjs from 'dayjs'
import type { Activity } from '../types'

type LogProps = {
    onLoadMore: () => void
    isLoading: boolean
    loadable: boolean
    activities: Activity[]
}

const Log = ({
    activities,
    loadable,
    isLoading,
    onLoadMore,
}: LogProps) => {
    // Show loading spinner on initial load
    if (isLoading && activities.length === 0) {
        return (
            <div className="flex justify-center items-center py-16">
                <Spinner size={40} />
            </div>
        )
    }

    return (
        <div>
            {activities.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                    No activity logs found
                </div>
            ) : (
                activities.map((log, index) => (
                    <div key={log.id + index} className="mb-8">
                        {log.events && log.events.length > 0 && (
                            <div className="mb-4 font-semibold uppercase">
                                {dayjs.unix(log.date).format('dddd, DD MMMM')}
                            </div>
                        )}
                        <Timeline>
                            {isEmpty(log.events) ? (
                                <Timeline.Item>No Activities</Timeline.Item>
                            ) : (
                                log.events.map((event, eventIndex) => (
                                    <Timeline.Item
                                        key={log.id + event.type + eventIndex}
                                        media={<ActivityAvatar data={event} />}
                                    >
                                        <div className="mt-1">
                                            <ActivityEvent data={event} />
                                        </div>
                                    </Timeline.Item>
                                ))
                            )}
                        </Timeline>
                    </div>
                ))
            )}
            <div className="text-center">
                {loadable && activities.length > 0 ? (
                    <Button loading={isLoading} onClick={onLoadMore}>
                        Load More
                    </Button>
                ) : activities.length > 0 ? (
                    'No more activity to load'
                ) : null}
            </div>
        </div>
    )
}

export default Log
