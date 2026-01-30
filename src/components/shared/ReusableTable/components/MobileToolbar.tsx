import { motion, AnimatePresence } from 'framer-motion'
import Button from '@/components/ui/Button'
import Select from '@/components/ui/Select'
import { TbCloudDownload, TbCloudUpload, TbFilter } from 'react-icons/tb'
import { IoMdAdd } from 'react-icons/io'
import { GrPowerReset } from 'react-icons/gr'
import { ReactNode } from 'react'
import PermissionCheck from '@/components/shared/PermissionCheck'

interface MobileToolbarProps {
    isOpen: boolean
    onUploadClick: () => void
    onDownloadClick: () => void
    onAddNew?: () => void
    onRefresh: () => void
    isDownloading: boolean
    pageSize: number
    onPageSizeChange: (size: number) => void
    actionTools?: ReactNode
    renderSearch?: () => ReactNode
    onFilterClick?: () => void
    hasFilter?: boolean
    permissionModule?: string
}

const MobileToolbar = ({
    isOpen,
    onUploadClick,
    onDownloadClick,
    onAddNew,
    onRefresh,
    isDownloading,
    pageSize,
    onPageSizeChange,
    actionTools,
    renderSearch,
    onFilterClick,
    hasFilter,
    permissionModule
}: MobileToolbarProps) => {
    const pageSizeOptions = [
        { value: 25, label: '25' },
        { value: 100, label: '100' },
        { value: 500, label: '500' },
        { value: 1000, label: '1000' },
    ]

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                >
                    <div className="flex flex-col gap-3 py-1 bg-white dark:bg-gray-900 border-b border-gray-50 dark:border-gray-800">

                        {/* 1. Upload/Download Buttons */}
                        <div className="grid grid-cols-2 gap-3">
                            <PermissionCheck module={permissionModule || ''} action="upload">
                                <Button
                                    block
                                    variant="default"
                                    icon={<TbCloudUpload className="text-xl" />}
                                    onClick={onUploadClick}
                                    className="justify-center h-11 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-600 font-semibold"
                                >
                                    Upload
                                </Button>
                            </PermissionCheck>

                            <PermissionCheck module={permissionModule || ''} action="download">
                                <Button
                                    block
                                    variant="default"
                                    icon={<TbCloudDownload className="text-xl" />}
                                    onClick={onDownloadClick}
                                    loading={isDownloading}
                                    className="justify-center h-11 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-600 font-semibold"
                                >
                                    Download
                                </Button>
                            </PermissionCheck>
                        </div>

                        {/* 2. Add New Button (Moved out of grid for consistent flex gap) */}
                        {onAddNew && (
                            <div className="w-full">
                                <PermissionCheck module={permissionModule || ''} action="add">
                                    <Button
                                        block
                                        variant="solid"
                                        icon={<IoMdAdd className="text-xl" />}
                                        onClick={onAddNew}
                                        className="justify-center h-11 shadow-sm font-semibold"
                                    >
                                        Add new
                                    </Button>
                                </PermissionCheck>
                            </div>
                        )}

                        {/* 3. Page Size and Column Selector */}
                        <div className="grid grid-cols-2 gap-3 items-center">
                            <Select
                                size="md"
                                isSearchable={false}
                                value={pageSizeOptions.filter(
                                    (option) => option.value === pageSize,
                                )}
                                options={pageSizeOptions}
                                onChange={(option) =>
                                    onPageSizeChange(option?.value as number)
                                }
                                className="h-11 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
                                menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                                styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
                            />
                            {actionTools && (
                                <div className="w-full flex justify-end h-11">
                                    {actionTools}
                                </div>
                            )}
                        </div>

                        {/* 4. Refresh and Filter */}
                        <div className='grid grid-cols-2 gap-3'>
                            <Button
                                block
                                variant="default"
                                icon={<GrPowerReset className="text-lg" />}
                                onClick={onRefresh}
                                className="justify-center h-11 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-600 font-semibold"
                            >
                                Refresh
                            </Button>

                            {hasFilter && (
                                <Button
                                    block
                                    variant="default"
                                    icon={<TbFilter className="text-xl" />}
                                    onClick={onFilterClick}
                                    className="justify-center h-11 border-gray-200 dark:border-gray-700 font-semibold bg-white dark:bg-gray-900 !text-slate-600"
                                >
                                    Filter
                                </Button>
                            )}
                        </div>

                        {/* 5. Search Input (Last Position) */}
                        {renderSearch && (
                            <div className="w-full">
                                {renderSearch()}
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

export default MobileToolbar
