import React from 'react'
import Dialog from '@/components/ui/Dialog'
import Button from '@/components/ui/Button'
import { HiCheckCircle, HiXCircle, HiInformationCircle } from 'react-icons/hi'

interface StatusDialogProps {
    isOpen: boolean
    onClose: () => void
    title?: string
    message?: string
    type?: 'success' | 'error' | 'info' | 'warning'
}

const StatusDialog = ({ isOpen, onClose, title, message, type = 'success' }: StatusDialogProps) => {

    let Icon = <HiCheckCircle className="text-green-500 text-6xl" />
    let defaultTitle = "Success"

    switch (type) {
        case 'error':
            Icon = <HiXCircle className="text-red-500 text-6xl" />
            defaultTitle = "Error"
            break;
        case 'info':
            Icon = <HiInformationCircle className="text-blue-500 text-6xl" />
            defaultTitle = "Info"
            break;
        case 'warning':
            Icon = <HiInformationCircle className="text-yellow-500 text-6xl" />
            defaultTitle = "Warning"
            break;
    }

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            closable={false}
            width={400}
            contentClassName="p-6 flex flex-col items-center justify-center text-center bg-white dark:bg-gray-800 rounded-lg"
        >
            <div className="mb-4">
                {Icon}
            </div>
            <h3 className="mb-2 text-xl font-bold text-gray-900 dark:text-gray-100">{title || defaultTitle}</h3>
            <p className="mb-6 text-gray-600 dark:text-gray-400">{message}</p>
            <Button variant="solid" onClick={onClose} className="min-w-[100px] bg-indigo-600 hover:bg-indigo-700">
                OK
            </Button>
        </Dialog>
    )
}

export default StatusDialog
