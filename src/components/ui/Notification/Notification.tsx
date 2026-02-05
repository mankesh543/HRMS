import { useCallback, useState } from 'react'
import classNames from 'classnames'
import useTimeout from '../hooks/useTimeout'
import CloseButton from '../CloseButton'
import StatusIcon from '../StatusIcon'
import type { CommonProps, TypeAttributes } from '../@types/common'
import type { ReactNode, MouseEvent, Ref } from 'react'
import { Button } from '../Button'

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
        onClose,
        style,
        ref,
        title,
        triggerByToast,
        type,
        width = 350,
        variant = 'centered',
        duration = variant === 'centered' ? 0 : 3000,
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
                        <StatusIcon
                            type={type}
                            className={classNames(
                                variant === 'centered' && 'text-7xl',
                                variant === 'centered' && type === 'success' && 'text-success drop-shadow-[0_0_10px_var(--success-subtle)]',
                                variant === 'centered' && type === 'info' && 'text-info drop-shadow-[0_0_10px_var(--info-subtle)]',
                                variant === 'centered' && type === 'warning' && 'text-warning drop-shadow-[0_0_10px_var(--warning-subtle)]',
                                variant === 'centered' && type === 'danger' && 'text-error drop-shadow-[0_0_10px_var(--error-subtle)]',
                            )}
                        />
                    </div>
                ) : null}
                {customIcon && <div className={variant === 'centered' ? 'mb-4' : 'mr-3'}>{customIcon}</div>}
                <div className={variant === 'centered' ? 'w-full flex flex-col items-center' : 'mr-4'}>
                    {title && (
                        <div
                            className={classNames(
                                'notification-title',
                                variant === 'centered' ? 'mb-2' : (children ? 'mb-2' : ''),
                            )}
                        >
                            {title}
                        </div>
                    )}
                    <div
                        className={classNames(
                            'notification-description',
                            variant === 'centered' ? 'mb-8 px-4' : (!title && children ? 'mt-1' : ''),
                        )}
                    >
                        {children}
                    </div>

                    
                        {/* <div className="flex justify-center w-full"> */}
                            <Button
                                variant='solid'
                                size='md'
                                // className="bg-primary hover:bg-primary-deep text-white font-bold py-2.5 px-10 rounded-xl transition-all active:scale-95 text-sm tracking-wider shadow-[0_4px_12px_-2px_var(--primary-subtle)]"
                                onClick={(e: any) => handleClose(e)}
                            >
                                OK
                            </Button>
                        {/* </div> */}
                    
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
