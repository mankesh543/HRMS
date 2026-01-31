import { useCallback, useState } from 'react'
import classNames from 'classnames'
import useTimeout from '../hooks/useTimeout'
import CloseButton from '../CloseButton'
import StatusIcon from '../StatusIcon'
import type { CommonProps, TypeAttributes } from '../@types/common'
import type { ReactNode, MouseEvent, Ref } from 'react'

export interface NotificationProps extends CommonProps {
    closable?: boolean
    customIcon?: ReactNode | string
    duration?: number
    onClose?: (e: MouseEvent<HTMLSpanElement>) => void
    ref?: Ref<HTMLDivElement>
    title?: string
    triggerByToast?: boolean
    type?: TypeAttributes.Status
    width?: number | string
    variant?: 'default' | 'centered'
}

const Notification = (props: NotificationProps) => {
    const {
        className,
        children,
        closable = false,
        customIcon,
        duration = 3000,
        onClose,
        style,
        ref,
        title,
        triggerByToast,
        type,
        width = 350,
        variant = 'default',
        ...rest
    } = props

    const [display, setDisplay] = useState('show')

    const { clear } = useTimeout(onClose as () => void, duration, duration > 0)

    const handleClose = useCallback(
        (e: MouseEvent<HTMLSpanElement>) => {
            setDisplay('hiding')
            onClose?.(e)
            clear()
            if (!triggerByToast) {
                setTimeout(() => {
                    setDisplay('hide')
                }, 400)
            }
        },
        [onClose, clear, triggerByToast],
    )

    const notificationClass = classNames(
        'notification',
        type && `notification-${type}`,
        variant && `notification-${variant}`,
        className
    )

    if (display === 'hide') {
        return null
    }

    return (
        <div
            ref={ref}
            {...rest}
            className={notificationClass}
            style={{ width: width, ...style }}
        >
            <div
                className={classNames(
                    variant === 'centered' ? 'flex flex-col items-center text-center p-6' : 'notification-content',
                    !children && 'no-child',
                )}
            >
                {type && !customIcon ? (
                    <div className={variant === 'centered' ? 'mb-4' : 'mr-3 mt-0.5'}>
                        <StatusIcon type={type} className={variant === 'centered' ? 'text-6xl' : ''} />
                    </div>
                ) : null}
                {customIcon && <div className={variant === 'centered' ? 'mb-4' : 'mr-3'}>{customIcon}</div>}
                <div className={variant === 'centered' ? 'w-full' : 'mr-4'}>
                    {title && (
                        <div
                            className={classNames(
                                'notification-title',
                                variant === 'centered' ? 'text-2xl mb-4 normal-case font-bold text-gray-900' : (children ? 'mb-2' : ''),
                            )}
                        >
                            {title}
                        </div>
                    )}
                    <div
                        className={classNames(
                            'notification-description',
                            variant === 'centered' ? 'text-lg text-gray-600 mb-6' : (!title && children ? 'mt-1' : ''),
                        )}
                    >
                        {children}
                    </div>

                    {variant === 'centered' && (
                        <button
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-8 rounded-lg shadow-lg active:transform active:scale-95 transition-all text-sm uppercase tracking-wider"
                            onClick={(e: any) => handleClose(e)}
                        >
                            OK
                        </button>
                    )}
                </div>
            </div>
            {closable && (
                <CloseButton
                    className="notification-close"
                    absolute={true}
                    onClick={handleClose}
                />
            )}
        </div>
    )
}

export default Notification
