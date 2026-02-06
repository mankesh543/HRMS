import classNames from 'classnames'
import type { CommonProps } from '../@types/common'
import type { ReactNode, Ref } from 'react'

export interface TimeLineItemProps extends CommonProps {
    isLast?: boolean
    isFirst?: boolean
    media?: string | ReactNode
    ref?: Ref<HTMLLIElement>
}

const TimeLineItem = (props: TimeLineItemProps) => {
    const { children, className, isLast, isFirst, media, ref } = props

    return (
        <li
            ref={ref}
            className={classNames(
                'timeline-item',
                isLast ? 'timeline-item-last' : '',
                className,
            )}
        >
            <div className="timeline-item-wrapper">
                <div
                    className={classNames(
                        'timeline-item-media',
                        isFirst && 'timeline-item-media-first',
                        isLast && 'timeline-item-media-last',
                    )}
                >
                    <div className="timeline-item-media-content">
                        {media || (
                            <div className="timeline-item-media-default" />
                        )}
                    </div>
                </div>
                <div
                    className={classNames(
                        'timeline-item-content',
                        isLast && 'timeline-item-content-last',
                    )}
                >
                    {children}
                </div>
            </div>
        </li>
    )
}

export default TimeLineItem
