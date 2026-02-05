import { useState } from 'react'
import StickyFooter from '@/components/shared/StickyFooter'
import Button from '@/components/ui/Button'
import Notification from '@/components/ui/Notification'
import toast from '@/components/ui/toast'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import useReusableTable from '../hooks/useReusableTable'
import { TbChecks } from 'react-icons/tb'
import type { Entity } from '../types'

type ReusableTableSelectedProps = {
    onDelete?: (items: Entity[]) => Promise<any>
    swrKey?: string
    fetchData?: any
}

const ReusableTableSelected = ({ onDelete, swrKey, fetchData }: ReusableTableSelectedProps) => {
    const {
        selectedCustomer,
        entityList,
        mutate,
        setSelectAllCustomer,
    } = useReusableTable(fetchData, swrKey || 'default-table')

    const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const handleDelete = () => {
        setDeleteConfirmationOpen(true)
    }

    const handleCancel = () => {
        setDeleteConfirmationOpen(false)
    }

    const handleConfirmDelete = async () => {
        setIsDeleting(true)
        try {
            let response: any = null
            if (onDelete) {
                response = await onDelete(selectedCustomer as Entity[])
            }

            // Extract result properly (handling standard API response wrappers)
            const resultData = response?.data || response

            // Check for failures based on 'failed' count in payload
            const isFailure = resultData && (
                (typeof resultData.failed === 'number' && resultData.failed > 0) ||
                (resultData.data && typeof resultData.data.failed === 'number' && resultData.data.failed > 0)
            )

            if (isFailure) {
                const innerResult = (resultData.data && typeof resultData.data.failed === 'number') ? resultData.data : resultData
                // Extract reason from errors array or standard message field
                const errorDetail = innerResult.errors?.[0]?.error || innerResult.errors?.[0]?.message || innerResult.message || 'Failed to delete selected items'

                toast.push(
                    <Notification type="danger" title="Error" variant="centered">
                        {errorDetail}
                    </Notification>,
                    { placement: 'middle-center' }
                )
            } else {
                toast.push(
                    <Notification type="success" title="Success" variant="centered">
                        Selected items deleted successfully
                    </Notification>,
                    { placement: 'middle-center' }
                )
            }

            setSelectAllCustomer([])
            await mutate()
        } catch (error: any) {
            console.error('Delete failed:', error)
            const errorMessage = error?.response?.data?.message || 'Failed to delete selected items';
            toast.push(
                <Notification type="danger" title="Error" variant="centered">
                    {errorMessage}
                </Notification>,
                { placement: 'middle-center' }
            )
        } finally {
            setIsDeleting(false)
            setDeleteConfirmationOpen(false)
        }
    }



    return (
        <>
            {selectedCustomer.length > 0 && (
                <StickyFooter
                    className=" flex items-center justify-between py-4 bg-white dark:bg-gray-800"
                    stickyClass="-mx-4 sm:-mx-8 border-t border-gray-200 dark:border-gray-700 px-8"
                    defaultClass="container mx-auto px-8 rounded-xl border border-gray-200 dark:border-gray-600 mt-4"
                >
                    <div className="container mx-auto">
                        <div className="flex items-center justify-between">
                            <span>
                                {selectedCustomer.length > 0 && (
                                    <span className="flex items-center gap-2">
                                        <span className="text-lg text-primary">
                                            <TbChecks />
                                        </span>
                                        <span className="font-semibold flex items-center gap-1">
                                            <span className="heading-text">
                                                {selectedCustomer.length}{' '}
                                                selected
                                            </span>
                                            <span>items</span>
                                        </span>
                                    </span>
                                )}
                            </span>

                            <div className="flex items-center">
                                {onDelete && (
                                    <Button
                                        size="sm"
                                        className="ltr:mr-3 rtl:ml-3"
                                        type="button"
                                        customColorClass={() =>
                                            'border-error ring-1 ring-error text-error hover:border-error hover:ring-error hover:text-error'
                                        }
                                        onClick={handleDelete}
                                        loading={isDeleting}
                                    >
                                        Delete
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </StickyFooter>
            )}
            <ConfirmDialog
                isOpen={deleteConfirmationOpen}
                type="danger"
                title="Delete selected items"
                confirmButtonProps={{
                    loading: isDeleting,
                    variant: 'solid',
                    customColorClass: () => 'bg-red-600 hover:bg-red-500 text-white'
                }}
                onClose={handleCancel}
                onRequestClose={handleCancel}
                onCancel={handleCancel}
                onConfirm={handleConfirmDelete}
            >
                <p>
                    {' '}
                    Are you sure you want to remove these selected items? This action
                    can&apos;t be undo.{' '}
                </p>
            </ConfirmDialog>
        </>
    )
}

export default ReusableTableSelected
