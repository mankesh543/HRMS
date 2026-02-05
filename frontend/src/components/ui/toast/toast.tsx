import ToastWrapper from './ToastWrapper'
import { PLACEMENT } from '../utils/constants'
import type { ToastProps, ToastWrapperProps } from './ToastWrapper'
import { NotificationPlacement } from '../@types/placement'
import type { ReactNode } from 'react'

export const toastDefaultProps = {
    placement: PLACEMENT.MIDDLE_CENTER as NotificationPlacement,
    offsetX: 0,
    offsetY: 0,
    transitionType: 'scale',
    block: false,
    singleMode: true,
}

export interface Toast {
    push(
        message: ReactNode,
        options?: ToastProps,
    ): string | undefined | Promise<string | undefined>
    remove(key: string): void
    removeAll(): void
}

const defaultWrapperId = 'default'
const wrappers = new Map()
const creationQueue = new Map()

function castPlacment(placement: NotificationPlacement) {
    if (/\top\b/.test(placement)) {
        return 'top-full'
    }

    if (/\bottom\b/.test(placement)) {
        return 'bottom-full'
    }
}

async function createWrapper(wrapperId: string, props: ToastProps) {
    const id = wrapperId || defaultWrapperId

    if (creationQueue.has(id)) {
        return creationQueue.get(id)
    }

    const promise = ToastWrapper.getInstance(
        props as ToastWrapperProps,
    ).then((response: any) => {
        const [wrapper] = response

        wrappers.set(id, wrapper)
        creationQueue.delete(id)
        return wrapper
    })

    creationQueue.set(id, promise)

    return promise
}

function getWrapper(wrapperId?: string) {
    if (wrappers.size === 0) {
        return null
    }
    return wrappers.get(wrapperId || defaultWrapperId)
}

const toast: Toast = (message: ReactNode) => toast.push(message)

toast.push = (message, options) => {
    const mergedOptions = {
        ...toastDefaultProps,
        ...options,
    } as ToastProps

    if (mergedOptions.singleMode) {
        toast.removeAll()
    }

    let id = mergedOptions.placement
    if (mergedOptions.block) {
        id = castPlacment(mergedOptions.placement as NotificationPlacement)
    }

    const wrapper = getWrapper(id)

    if (wrapper?.current) {
        return wrapper.current.push(message)
    }

    return createWrapper(id ?? '', mergedOptions).then((ref: any) => {
        return ref.current?.push(message)
    })
}



toast.remove = (key) => {
    wrappers.forEach((elm) => {
        elm.current.remove(key)
    })
}

toast.removeAll = () => {
    wrappers.forEach((elm) => elm.current.removeAll())
}

export default toast
