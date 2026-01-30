import { useNavigate } from 'react-router'
import Papa, { ParseResult } from 'papaparse'
import { ReactNode, useRef, ChangeEvent, useState, useMemo } from 'react'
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

    const [isDownloading, setIsDownloading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const handleDownload = async (dataToUse?: any[]) => {
        const listToExport = dataToUse || []

        if (!dataToUse && onDownload) {
            onDownload()
            return
        }

        let list = listToExport
        if (!dataToUse) {
            if (!fetchData) return
            setIsDownloading(true)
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

    const handleUploadClick = () => {
        fileInputRef.current?.click()
    }

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (onUpload) {
            Promise.resolve(onUpload(file)).then(() => mutate())
        }
        e.target.value = ''
    }

    const isTaskTable = title?.toLowerCase().includes('task')

    return (
        <div className="flex gap-3">
            {/* ===== DESKTOP (md and up) ===== */}
            <div className="hidden md:flex items-center gap-3">
                <PermissionCheck module={permissionModule || ''} action="bulk">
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
                                    setFilterData({})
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
                                <Dropdown.Item onClick={() => { }}>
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
                                    <Dropdown.Item onClick={() => { }}>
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
                            <Button variant="default" icon={<TbCloudUpload className="text-xl" />} onClick={handleUploadClick} className="text-slate-600 dark:text-gray-300 font-semibold">Upload</Button>
                        </PermissionCheck>
                        <PermissionCheck module={permissionModule} action="download">
                            <Button variant="default" icon={<TbCloudDownload className="text-xl" />} onClick={() => handleDownload()} loading={isDownloading} className="text-slate-600 dark:text-gray-300 font-semibold">Download</Button>
                        </PermissionCheck>
                        <PermissionCheck module={permissionModule} action="add">
                            <Button variant="solid" icon={<IoMdAdd className="text-xl" />} onClick={() => onAddNew?.()}>Add new</Button>
                        </PermissionCheck>
                    </>
                ) : (
                    <>
                        <Button variant="default" icon={<TbCloudUpload className="text-xl" />} onClick={handleUploadClick} className="text-slate-600 dark:text-gray-300 font-semibold">Upload</Button>
                        <Button variant="default" icon={<TbCloudDownload className="text-xl" />} onClick={() => handleDownload()} loading={isDownloading} className="text-slate-600 dark:text-gray-300 font-semibold">Download</Button>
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

            <input ref={fileInputRef} type="file" accept=".csv, .xlsx, .xls" hidden onChange={handleFileChange} />
        </div>
    )
}

export default ReusableTableActionTools
