import { useNavigate } from 'react-router'
import Papa, { ParseResult } from 'papaparse'
import { ReactNode, useRef, ChangeEvent, useState, useMemo } from 'react'
import { IoMdAdd } from 'react-icons/io'
import Button from '@/components/ui/Button'
import Select from '@/components/ui/Select'
import { toast, Notification } from '@/components/ui'
import cloneDeep from 'lodash/cloneDeep'
import ReusableTableTableFilter from './ReusableTableTableFilter'
import Dropdown from '@/components/ui/Dropdown'
import Drawer from '@/components/ui/Drawer'
import { GoMultiSelect } from 'react-icons/go'
import {
    TbCloudDownload,
    TbCloudUpload,
    TbMenu2,
    TbFilter,
} from 'react-icons/tb'
import useReusableTable from '../hooks/useReusableTable'
import Dialog from '@/components/ui/Dialog'
import useAuth from '@/auth/useAuth'

const ReusableTableActionTools = ({
    title,
    onAddNew,
    actionTools,
    onUpload,
    onDownload,
    columns,
    fetchData,
    swrKey,
    sideFilter,
}: {
    title?: string
    onAddNew?: () => void
    actionTools?: ReactNode
    onUpload?: (file: File) => void
    onDownload?: () => void
    columns?: any[]
    fetchData?: any
    swrKey?: string
    sideFilter?: (onClose: () => void) => ReactNode
}) => {
    const navigate = useNavigate()
    const { user } = useAuth()
    const {
        entityList,
        tableData,
        setTableData,
        mutate,
        filterData,
        setFilterData,
    } = useReusableTable(fetchData, swrKey || 'default-table')

    const filename = `${title?.toLowerCase().replace(/\s+/g, '-') || 'data'}-list.csv`

    const getNestedValue = (obj: any, path: string) => {
        return path
            .split('.')
            .reduce(
                (acc, part) =>
                    acc && acc[part] !== undefined ? acc[part] : undefined,
                obj,
            )
    }

    const [drawerIsOpen, setDrawerIsOpen] = useState(false)
    const [filterIsOpen, setFilterIsOpen] = useState(false)
    const [isDownloading, setIsDownloading] = useState(false)

    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const handleDownload = async () => {
        if (onDownload) {
            onDownload()
            return
        }

        if (!fetchData) return

        setIsDownloading(true)
        try {
            // Fetch ALL data by setting a very large limit
            const response = await fetchData({
                ...tableData,
                ...filterData,
                pageIndex: 1,
                pageSize: 10000000, // Increased limit to 1 crore (10 million) records
            })

            const list = Array.isArray(response)
                ? response
                : response?.data?.data || response?.list || response?.data || []

            if (!list || list.length === 0) {
                toast.push(
                    <Notification title="No data to download" type="warning" />,
                )
                return
            }

            const dataToExport = list.map((row: any, index: number) => {
                const newRow: any = {}
                newRow['#'] = index + 1

                columns?.forEach((col: any) => {
                    const header = col.header
                    if (
                        typeof header === 'string' &&
                        header !== '#' &&
                        header !== 'Action'
                    ) {
                        const key = col.accessorKey || col.id
                        if (key) {
                            const value = getNestedValue(row, key)
                            newRow[header] =
                                value !== undefined && value !== null
                                    ? value
                                    : '-'
                        }
                    }
                })
                return newRow
            })

            const csv = Papa.unparse(dataToExport)
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.setAttribute('href', url)
            link.setAttribute('download', filename)
            link.style.visibility = 'hidden'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)

            toast.push(
                <Notification title="Download successful" type="success" />,
            )
        } catch (error) {
            console.error('Download error:', error)
            toast.push(<Notification title="Download failed" type="danger" />)
        } finally {
            setIsDownloading(false)
        }
    }

    const handleUploadClick = () => {
        fileInputRef.current?.click()
        setDrawerIsOpen(false)
    }

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (onUpload) {
            Promise.resolve(onUpload(file)).then(() => {
                mutate()
            })
        } else {
            Papa.parse<Record<string, unknown>>(file, {
                header: true,
                skipEmptyLines: true,
                complete: (result: ParseResult<Record<string, unknown>>) => {
                    console.log('Uploaded CSV data:', result.data)
                },
                error: (err: any) => {
                    console.error('CSV parse error:', err)
                },
            })
        }

        e.target.value = ''
    }

    const pageSizeOptions = [
        { value: 25, label: '25' },
        { value: 100, label: '100' },
        { value: 500, label: '500' },
        { value: 1000, label: '1000' },
    ]

    const handlePageSizeChange = (val: number) => {
        const newTableData = cloneDeep(tableData)
        newTableData.pageSize = val
        newTableData.pageIndex = 1
        setTableData(newTableData)
    }

    const isTaskTable = title?.toLowerCase().includes('task')

    return (
        <div className="flex gap-3">
            {/* ===== DESKTOP (md and up) ===== */}
            <div className="hidden md:flex items-center gap-3">
                <div className="flex items-center gap-2 mr-2">
                    <Button
                        size="md"
                        variant={
                            filterData.status === 'Active' ||
                            (Array.isArray(filterData.status) &&
                                filterData.status.includes('Active')) ||
                            filterData.taskStatus === 'Active' ||
                            (Array.isArray(filterData.taskStatus) &&
                                filterData.taskStatus.includes('Active'))
                                ? 'solid'
                                : 'default'
                        }
                        className={
                            filterData.status === 'Active' ||
                            (Array.isArray(filterData.status) &&
                                filterData.status.includes('Active')) ||
                            filterData.taskStatus === 'Active' ||
                            (Array.isArray(filterData.taskStatus) &&
                                filterData.taskStatus.includes('Active'))
                                ? 'bg-primary shadow-md'
                                : ''
                        }
                        onClick={() => {
                            const statusKey = title
                                ?.toLowerCase()
                                .includes('task')
                                ? 'taskStatus'
                                : 'status'
                            const currentStatus = filterData[statusKey]
                            let nextStatus: any = 'Active'

                            if (
                                currentStatus === 'Active' ||
                                (Array.isArray(currentStatus) &&
                                    currentStatus.includes('Active'))
                            ) {
                                nextStatus = undefined
                            }

                            const nextFilterData = {
                                ...filterData,
                                [statusKey]: nextStatus,
                            }
                            if (!nextStatus) delete nextFilterData[statusKey]

                            setFilterData(nextFilterData)
                            setTableData({ ...tableData, pageIndex: 1 })
                        }}
                    >
                        Active
                    </Button>
                    <Button
                        size="md"
                        variant={
                            filterData.status === 'Inactive' ||
                            (Array.isArray(filterData.status) &&
                                filterData.status.includes('Inactive')) ||
                            filterData.taskStatus === 'Inactive' ||
                            (Array.isArray(filterData.taskStatus) &&
                                filterData.taskStatus.includes('Inactive'))
                                ? 'solid'
                                : 'default'
                        }
                        className={
                            filterData.status === 'Inactive' ||
                            (Array.isArray(filterData.status) &&
                                filterData.status.includes('Inactive')) ||
                            filterData.taskStatus === 'Inactive' ||
                            (Array.isArray(filterData.taskStatus) &&
                                filterData.taskStatus.includes('Inactive'))
                                ? 'bg-primary shadow-md'
                                : ''
                        }
                        onClick={() => {
                            const statusKey = title
                                ?.toLowerCase()
                                .includes('task')
                                ? 'taskStatus'
                                : 'status'
                            const currentStatus = filterData[statusKey]
                            let nextStatus: any = 'Inactive'

                            if (
                                currentStatus === 'Inactive' ||
                                (Array.isArray(currentStatus) &&
                                    currentStatus.includes('Inactive'))
                            ) {
                                nextStatus = undefined
                            }

                            const nextFilterData = {
                                ...filterData,
                                [statusKey]: nextStatus,
                            }
                            if (!nextStatus) delete nextFilterData[statusKey]

                            setFilterData(nextFilterData)
                            setTableData({ ...tableData, pageIndex: 1 })
                        }}
                    >
                        Inactive
                    </Button>
                </div>

                <Dropdown
                    trigger="click"
                    title="Bulk Action"
                    renderTitle={
                        <Button variant="default" icon={<GoMultiSelect />}>
                            Bulk Action &#9660;
                        </Button>
                    }
                >
                    {/* ================= TASK TABLE OPTIONS ================= */}
                    {isTaskTable && (
                        <>
                            <Dropdown.Item
                                onClick={() => {
                                    setFilterData({ viewMode: 'MY_PENDING' })
                                    setTableData({ ...tableData, pageIndex: 1 })
                                    mutate()
                                }}
                            >
                                My Pending Tasks
                            </Dropdown.Item>

                            <Dropdown.Item
                                onClick={() => {
                                    setFilterData({ viewMode: 'TEAM_PENDING' })
                                    setTableData({ ...tableData, pageIndex: 1 })
                                    mutate()
                                }}
                            >
                                Team Pending Tasks
                            </Dropdown.Item>

                            <Dropdown.Item
                                onClick={() => {
                                    setFilterData({
                                        viewMode: 'REVIEW_PENDING_BY_ME',
                                    })
                                    setTableData({ ...tableData, pageIndex: 1 })
                                    mutate()
                                }}
                            >
                                Review Pending by Me
                            </Dropdown.Item>

                            <Dropdown.Item
                                onClick={() => {
                                    setFilterData({
                                        viewMode: 'REVIEW_PENDING_BY_TEAM',
                                    })
                                    setTableData({ ...tableData, pageIndex: 1 })
                                    mutate()
                                }}
                            >
                                Review Pending by Team
                            </Dropdown.Item>

                            <Dropdown.Item
                                onClick={() => {
                                    setFilterData({ viewMode: 'MY_COMPLETED' })
                                    setTableData({ ...tableData, pageIndex: 1 })
                                    mutate()
                                }}
                            >
                                My Completed Tasks
                            </Dropdown.Item>

                            <Dropdown.Item
                                onClick={() => {
                                    setFilterData({
                                        viewMode: 'TEAM_COMPLETED',
                                    })
                                    setTableData({ ...tableData, pageIndex: 1 })
                                    mutate()
                                }}
                            >
                                Team Completed Tasks
                            </Dropdown.Item>
                        </>
                    )}

                    {/* ================= STANDARD BULK ACTIONS ================= */}
                    {!isTaskTable && (
                        <>
                            <Dropdown.Item onClick={() => {}}>
                                Select All
                            </Dropdown.Item>
                            <Dropdown.Item onClick={() => {}}>
                                Clear Selection
                            </Dropdown.Item>
                            <Dropdown.Item onClick={() => {}}>
                                Mark as Active
                            </Dropdown.Item>
                            <Dropdown.Item onClick={() => {}}>
                                Mark as Inactive
                            </Dropdown.Item>
                            <Dropdown.Item onClick={() => {}}>
                                Assign to Group
                            </Dropdown.Item>
                            <Dropdown.Item onClick={() => {}}>
                                Export Selected
                            </Dropdown.Item>
                            <Dropdown.Item onClick={() => {}}>
                                Share
                            </Dropdown.Item>
                            <Dropdown.Item onClick={() => {}}>
                                Delete Selected
                            </Dropdown.Item>
                        </>
                    )}
                </Dropdown>

                <Button
                    variant="default"
                    icon={<TbCloudUpload className="text-xl" />}
                    onClick={handleUploadClick}
                >
                    Upload
                </Button>

                <Button
                    variant="default"
                    icon={<TbCloudDownload className="text-xl" />}
                    onClick={handleDownload}
                    loading={isDownloading}
                >
                    Download
                </Button>

                <Button
                    variant="solid"
                    icon={<IoMdAdd className="text-xl" />}
                    onClick={() => onAddNew?.()}
                >
                    Add new
                </Button>
            </div>

            {/* ===== MOBILE (< md) ===== */}
            <div className="md:hidden">
                <Button
                    variant="default"
                    icon={<TbMenu2 className="text-xl" />}
                    onClick={() => setDrawerIsOpen(true)}
                />

                <Drawer
                    isOpen={drawerIsOpen}
                    onClose={() => setDrawerIsOpen(false)}
                    placement="bottom"
                    width="100%"
                    height="100%"
                    title="Menu"
                >
                    <div className="flex flex-col gap-6 py-2">
                        <div className="flex flex-col gap-3">
                            <div className="flex gap-2">
                                <Button
                                    block
                                    variant="default"
                                    icon={<TbCloudUpload className="text-xl" />}
                                    onClick={handleUploadClick}
                                    className="justify-start"
                                >
                                    Upload
                                </Button>

                                <Button
                                    block
                                    variant="default"
                                    icon={
                                        <TbCloudDownload className="text-xl" />
                                    }
                                    onClick={() => {
                                        setDrawerIsOpen(false)
                                        handleDownload()
                                    }}
                                    loading={isDownloading}
                                    className="justify-start"
                                >
                                    Download
                                </Button>
                            </div>

                            {onAddNew && (
                                <Button
                                    block
                                    variant="solid"
                                    icon={<IoMdAdd className="text-xl" />}
                                    onClick={() => {
                                        setDrawerIsOpen(false)
                                        onAddNew?.()
                                    }}
                                    className="justify-start"
                                >
                                    Add new
                                </Button>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <div className="flex flex-col gap-3 w-full">
                                <Select
                                    size="md"
                                    isSearchable={false}
                                    value={pageSizeOptions.filter(
                                        (option) =>
                                            option.value === tableData.pageSize,
                                    )}
                                    options={pageSizeOptions}
                                    onChange={(option) =>
                                        handlePageSizeChange(
                                            option?.value as number,
                                        )
                                    }
                                />
                            </div>
                            {actionTools}
                        </div>
                    </div>
                </Drawer>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept=".csv, .xlsx, .xls"
                hidden
                onChange={handleFileChange}
            />
        </div>
    )
}

export default ReusableTableActionTools
