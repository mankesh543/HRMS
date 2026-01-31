import { useNavigate } from 'react-router'
import Papa, { ParseResult } from 'papaparse'
import { ReactNode, useRef, ChangeEvent, useState } from 'react'
import { IoMdAdd } from 'react-icons/io'
import Button from '@/components/ui/Button'
import Select from '@/components/ui/Select'
import { toast, Notification } from '@/components/ui'
import cloneDeep from 'lodash/cloneDeep'
import Dropdown from '@/components/ui/Dropdown'
import Drawer from '@/components/ui/Drawer'
import { GoMultiSelect } from 'react-icons/go'
import {
    TbCloudDownload,
    TbCloudUpload,
    TbMenu2,
    TbFilter,
} from 'react-icons/tb'
import { HiOutlineX } from 'react-icons/hi'
import useReusableTable from '../hooks/useReusableTable'
import Dialog from '@/components/ui/Dialog'
import useAuth from '@/auth/useAuth'
import { utils, writeFile } from 'xlsx'
import MobileToolbar from './MobileToolbar'
import { TaskViewMode } from '@/services/TaskService'
import PermissionCheck from '@/components/shared/PermissionCheck'

const ReusableTableActionTools = ({
    title,
    onAddNew,
    actionTools,
    onUpload,
    onDownload,
    columns,
    fetchData,
    swrKey,
    onMenuClick,
    isMenuOpen,
    onDelete,
    permissionModule
}: {
    title?: string
    onAddNew?: () => void
    actionTools?: ReactNode
    onUpload?: (file: File) => void
    onDownload?: () => void
    columns?: any[]
    fetchData?: any
    swrKey?: string
    onMenuClick?: () => void
    isMenuOpen?: boolean
    onDelete?: (items: any[]) => Promise<void>
    permissionModule?: string
}) => {
    const navigate = useNavigate()
    const {
        mutate,
        tableData,
        filterData,
        selectedCustomer,
        setFilterData,
        setSelectAllCustomer,
        setViewTitle,
        entityList,
    } = useReusableTable(fetchData, swrKey || 'default-table')

    const filename = `${title?.toLowerCase().replace(/\s+/g, '-') || 'data'}-list.xlsx`

    const getNestedValue = (obj: any, path: string) => {
        return path
            .split('.')
            .reduce(
                (acc, part) =>
                    acc && acc[part] !== undefined ? acc[part] : undefined,
                obj,
            )
    }

    const [confirmDownload, setConfirmDownload] = useState(false)
    const [confirmUploadStart, setConfirmUploadStart] = useState(false)
    const [downloadParams, setDownloadParams] = useState<any[] | undefined>(undefined)
    const [isDownloading, setIsDownloading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement | null>(null)

    // DOWNLOAD LOGIC
    const handleDownload = async (dataToUse?: any[]) => {
        setDownloadParams(dataToUse)
        setConfirmDownload(true)
    }

    const executeDownload = async () => {
        setConfirmDownload(false)
        const dataToUse = downloadParams
        const listToExport = dataToUse || []

        if (!dataToUse && onDownload) {
            toast.push(
                <Notification title="Download Started" type="info">
                    The report is being generated in the background. You can continue your work.
                </Notification>
            )

            try {
                await onDownload()
            } catch (error) {
                console.error('Download error:', error)
                toast.push(<Notification title="Download failed" type="danger" />)
            }
            return
        }

        let list = listToExport
        if (!dataToUse) {
            if (!fetchData) return
            setIsDownloading(true)

            toast.push(
                <Notification title="Report Generation" type="info">
                    Gathering data... this may take a moment.
                </Notification>
            )

            try {
                const response = await fetchData({
                    ...tableData,
                    ...filterData,
                    pageIndex: 1,
                    pageSize: 10000000,
                })

                list = Array.isArray(response)
                    ? response
                    : response?.data?.data || response?.list || response?.data || []
            } catch (error) {
                console.error('Download error:', error)
                toast.push(<Notification title="Download failed" type="danger" />)
                setIsDownloading(false)
                return
            }
        }

        if (!list || list.length === 0) {
            toast.push(<Notification title="No data to download" type="warning" />)
            setIsDownloading(false)
            return
        }

        try {
            const dataToExport = list.map((row: any, index: number) => {
                const newRow: any = {}
                newRow['#'] = index + 1
                columns?.forEach((col: any) => {
                    const header = col.header
                    if (typeof header === 'string' && header !== '#' && header !== 'Action') {
                        const key = col.accessorKey || col.id
                        if (key) {
                            const value = getNestedValue(row, key)
                            newRow[header] = value !== undefined && value !== null ? value : '-'
                        }
                    }
                })
                return newRow
            })

            const worksheet = utils.json_to_sheet(dataToExport)
            const workbook = utils.book_new()
            utils.book_append_sheet(workbook, worksheet, 'Data')
            writeFile(workbook, filename)
            toast.push(<Notification title="Download successful" type="success" />)
        } catch (error) {
            console.error('Export error:', error)
            toast.push(<Notification title="Export failed" type="danger" />)
        } finally {
            setIsDownloading(false)
        }
    }

    // UPLOAD LOGIC
    const handleUploadClick = () => {
        setConfirmUploadStart(true)
    }

    const onConfirmUploadStart = () => {
        setConfirmUploadStart(false)
        // Add a small timeout to allow the modal to close and focus to return, 
        // ensuring the file picker opens reliably.
        setTimeout(() => {
            fileInputRef.current?.click()
        }, 100)
    }

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (!onUpload) return

        // Specific requirements: Popup -> Yes -> Picker -> Upload (Immediate in background)
        toast.push(
            <Notification title="Upload Started" type="info">
                Uploading {file.name}...
            </Notification>
        )

        try {
            await Promise.resolve(onUpload(file))
            mutate()
        } catch (error) {
            console.error('Upload error:', error)
            toast.push(<Notification title="Upload failed" type="danger" />)
        } finally {
            e.target.value = '' // Reset input
        }
    }

    const [confirmDelete, setConfirmDelete] = useState(false)

    const handleDeleteClick = () => {
        if (!selectedCustomer || selectedCustomer.length === 0) {
            toast.push(<Notification title="No items selected" type="warning" />)
            return
        }
        setConfirmDelete(true)
    }

    const executeDelete = async () => {
        setConfirmDelete(false)
        if (!onDelete || !selectedCustomer.length) return

        toast.push(
            <Notification title="Deletion Started" type="info">
                Deleting {selectedCustomer.length} items...
            </Notification>
        )

        try {
            await onDelete(selectedCustomer)
            setSelectAllCustomer([]) // Clear selection after delete
            mutate() // Refresh table
            toast.push(<Notification title="Deletion successful" type="success" />)
        } catch (error) {
            console.error('Delete error:', error)
            toast.push(<Notification title="Deletion failed" type="danger" />)
        }
    }

    const isTaskTable = title?.toLowerCase().includes('task')

    return (
        <>
            <div className="flex gap-3">
                {/* ... Existing Desktop View Code ... */}
                <div className="hidden md:flex items-center gap-3">
                    <PermissionCheck module={permissionModule || ''} action="bulk">
                        {/* ... Dropdown ... */}
                        <Dropdown
                            trigger="click"
                            renderTitle={
                                <Button variant="default" icon={<GoMultiSelect />} className="text-slate-600 dark:text-gray-300 font-semibold">
                                    Bulk Action &#9660;
                                </Button>
                            }
                        >
                            {isTaskTable ? (
                                <>
                                    <Dropdown.Item onClick={() => {
                                        setFilterData({ viewMode: TaskViewMode.ALL })
                                        setViewTitle('All Tasks')
                                    }}>
                                        Show All Tasks
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => {
                                        setFilterData({ viewMode: TaskViewMode.MY_PENDING })
                                        setViewTitle('My Pending Tasks')
                                    }}>
                                        My Pending Tasks
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => {
                                        setFilterData({ viewMode: TaskViewMode.TEAM_PENDING })
                                        setViewTitle('Team Pending Tasks')
                                    }}>
                                        Team Pending Tasks
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => {
                                        setFilterData({ viewMode: TaskViewMode.REVIEW_PENDING_BY_ME })
                                        setViewTitle('Review Pending by Me')
                                    }}>
                                        Review Pending by Me
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => {
                                        setFilterData({ viewMode: TaskViewMode.REVIEW_PENDING_BY_TEAM })
                                        setViewTitle('Review Pending by Team')
                                    }}>
                                        Review Pending by Team
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => {
                                        setFilterData({ viewMode: TaskViewMode.MY_COMPLETED })
                                        setViewTitle('My Completed Tasks')
                                    }}>
                                        My Completed Tasks
                                    </Dropdown.Item>

                                    <Dropdown.Item onClick={() => {
                                        setFilterData({ viewMode: TaskViewMode.TEAM_COMPLETED })
                                        setViewTitle('Team Completed Tasks')
                                    }}>
                                        Team Completed Tasks
                                    </Dropdown.Item>

                                </>
                            ) : (
                                <>
                                    <Dropdown.Item onClick={() => { }}>
                                        Select All
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => {
                                        setSelectAllCustomer([])
                                    }}>
                                        Clear Selection
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => { }}>
                                        Mark as Active
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => { }}>
                                        Mark as Inactive
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => { }}>
                                        Assign to Group
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => { }}>
                                        Export Selected
                                    </Dropdown.Item>
                                    <Dropdown.Item onClick={() => { }}>
                                        Share
                                    </Dropdown.Item>
                                    <PermissionCheck module={permissionModule || ''} action="delete">
                                        <Dropdown.Item onClick={handleDeleteClick}>
                                            Delete Selected
                                        </Dropdown.Item>
                                    </PermissionCheck>
                                </>
                            )}
                        </Dropdown>
                    </PermissionCheck>

                    {permissionModule ? (
                        <>
                            <PermissionCheck module={permissionModule} action="upload">
                                <Button variant="default" icon={<TbCloudUpload className="text-xl" />} onClick={handleUploadClick}>Upload</Button>
                            </PermissionCheck>
                            <PermissionCheck module={permissionModule} action="download">
                                <Button variant="default" icon={<TbCloudDownload className="text-xl" />} onClick={() => handleDownload()} loading={isDownloading}>Download</Button>
                            </PermissionCheck>
                            <PermissionCheck module={permissionModule} action="add">
                                <Button variant="solid" icon={<IoMdAdd className="text-xl" />} onClick={() => onAddNew?.()}>Add new</Button>
                            </PermissionCheck>
                        </>
                    ) : (
                        <>
                            <Button variant="default" icon={<TbCloudUpload className="text-xl" />} onClick={handleUploadClick}>Upload</Button>
                            <Button variant="default" icon={<TbCloudDownload className="text-xl" />} onClick={() => handleDownload()} loading={isDownloading}>Download</Button>
                            <Button variant="solid" icon={<IoMdAdd className="text-xl" />} onClick={() => onAddNew?.()}>Add new</Button>
                        </>
                    )}
                </div>

                {/* ===== MOBILE Toggle Button ===== */}
                <div className="md:hidden">
                    <Button
                        variant="default"
                        icon={isMenuOpen ? <HiOutlineX className="text-xl" /> : <TbMenu2 className="text-xl" />}
                        className="text-primary"
                        onClick={onMenuClick}
                    />
                </div>
            </div>

            <input ref={fileInputRef} type="file" accept=".csv, .xlsx, .xls" hidden onChange={handleFileChange} />

            <ConfirmDownloadDialog
                isOpen={confirmDownload}
                onClose={() => setConfirmDownload(false)}
                onConfirm={executeDownload}
            />

            <ConfirmUploadStartDialog
                isOpen={confirmUploadStart}
                onClose={() => setConfirmUploadStart(false)}
                onConfirm={onConfirmUploadStart}
            />

            <ConfirmBulkDeleteDialog
                isOpen={confirmDelete}
                count={selectedCustomer?.length || 0}
                onClose={() => setConfirmDelete(false)}
                onConfirm={executeDelete}
            />
        </>
    )
}

const ConfirmDownloadDialog = ({ isOpen, onClose, onConfirm }: { isOpen: boolean, onClose: () => void, onConfirm: () => void }) => {
    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            onRequestClose={onClose}
        >
            <div className="flex flex-col h-full justify-between">
                <h5 className="mb-4">Confirm Download</h5>
                <p>
                    Are you sure you want to download this report?
                    The process will continue in the background.
                </p>
                <div className="text-right mt-6">
                    <Button
                        className="mr-2"
                        variant="default"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="solid"
                        onClick={onConfirm}
                    >
                        Download
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}

const ConfirmUploadStartDialog = ({ isOpen, onClose, onConfirm }: { isOpen: boolean, onClose: () => void, onConfirm: () => void }) => {
    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            onRequestClose={onClose}
        >
            <div className="flex flex-col h-full justify-between">
                <h5 className="mb-4">Confirm Upload</h5>
                <p>
                    Are you sure you want to upload a file?
                    This will open the file picker.
                </p>
                <div className="text-right mt-6">
                    <Button
                        className="mr-2"
                        variant="default"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="solid"
                        onClick={onConfirm}
                    >
                        Upload
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}

const ConfirmBulkDeleteDialog = ({ isOpen, count, onClose, onConfirm }: { isOpen: boolean, count: number, onClose: () => void, onConfirm: () => void }) => {
    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            onRequestClose={onClose}
        >
            <div className="flex flex-col h-full justify-between">
                <h5 className="mb-4">Confirm Deletion</h5>
                <p>
                    Are you sure you want to delete <strong>{count}</strong> selected items?
                    This action cannot be undone.
                </p>
                <div className="text-right mt-6">
                    <Button
                        className="mr-2"
                        variant="default"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="solid"
                        color="red-600"
                        onClick={onConfirm}
                    >
                        Delete
                    </Button>
                </div>
            </div>
        </Dialog>
    )
}

export default ReusableTableActionTools
