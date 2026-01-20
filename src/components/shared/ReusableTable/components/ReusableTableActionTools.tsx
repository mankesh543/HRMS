import { useNavigate } from 'react-router'
import { CSVLink } from 'react-csv'
import Papa, { ParseResult } from 'papaparse'
import { ReactNode, useRef, ChangeEvent, useState, useMemo } from 'react'
import { IoMdAdd } from 'react-icons/io'
import Button from '@/components/ui/Button'
// import Dropdown from '@/components/ui/Dropdown'
// import DropdownItem from '@/components/ui/Dropdown/DropdownItem'
import Select from '@/components/ui/Select'
import cloneDeep from 'lodash/cloneDeep'
import ReusableTableTableFilter from './ReusableTableTableFilter'
// import { PiTextColumnsThin } from 'react-icons/pi'
import Dropdown from '@/components/ui/Dropdown'
import Drawer from '@/components/ui/Drawer'
import { GoMultiSelect } from "react-icons/go";


import { TbCloudDownload, TbCloudUpload, TbMenu2 } from 'react-icons/tb'

import useReusableTable from '../hooks/useReusableTable'

const ReusableTableActionTools = ({
    title,
    onAddNew,
    actionTools,
    onUpload,
    onDownload,
    columns,
    fetchData,
    swrKey
}: {
    title?: string,
    onAddNew?: () => void,
    actionTools?: ReactNode,
    onUpload?: (file: File) => void,
    onDownload?: () => void,
    columns?: any[],
    fetchData?: any,
    swrKey?: string
}) => {
    const navigate = useNavigate()
    const { entityList, tableData, setTableData, mutate } = useReusableTable(fetchData, swrKey || 'default-table')

    const filename = `${title?.toLowerCase().replace(/\s+/g, '-') || 'data'}-list.csv`

    const getNestedValue = (obj: any, path: string) => {
        return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj)
    }

    const cleanData = useMemo(() => {
        if (!entityList || !columns) return []

        return entityList.map((row: any, index: number) => {
            const newRow: any = {}

            // Add Row Number (#)
            const { pageIndex, pageSize } = tableData
            newRow['#'] = ((pageIndex as number) - 1) * (pageSize as number) + index + 1

            columns.forEach((col: any) => {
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
    }, [entityList, columns, tableData])

    const [drawerIsOpen, setDrawerIsOpen] = useState(false)

    const fileInputRef = useRef<HTMLInputElement | null>(null)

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
        { value: 10, label: '10' },
        { value: 25, label: '25' },
        { value: 50, label: '50' },
        { value: 100, label: '100' },
    ]

    const handlePageSizeChange = (val: number) => {
        const newTableData = cloneDeep(tableData)
        newTableData.pageSize = val
        newTableData.pageIndex = 1
        setTableData(newTableData)
    }

    return (
        <div className="flex gap-3">
            {/* ===== DESKTOP (md and up) ===== */}
            <div className="hidden md:flex gap-3">
                <Dropdown
                    trigger="click"
                    title="Bulk Action"
                    renderTitle={<Button variant="default" icon={<GoMultiSelect />}>Bulk Action</Button>}
                >
                    <Dropdown.Item onClick={() => { }}>Select All</Dropdown.Item>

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

                    <Dropdown.Item onClick={() => { }}>Share</Dropdown.Item>

                    <Dropdown.Item onClick={() => { }}>
                        Delete Selected
                    </Dropdown.Item>
                </Dropdown>

                <Button
                    variant="default"
                    icon={<TbCloudUpload className="text-xl" />}
                    onClick={handleUploadClick}
                >
                    Upload
                </Button>

                {onDownload ? (
                    <Button
                        variant="default"
                        icon={<TbCloudDownload className="text-xl" />}
                        onClick={onDownload}
                    >
                        Download
                    </Button>
                ) : (
                    <CSVLink filename={filename} data={cleanData}>
                        <Button
                            variant="default"
                            icon={<TbCloudDownload className="text-xl" />}
                        >
                            Download
                        </Button>
                    </CSVLink>
                )}

                <Button
                    variant="solid"
                    icon={<IoMdAdd className="text-xl" />}
                    onClick={onAddNew}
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
                        {/* 1-3. Main Actions */}
                        <div className="flex flex-col gap-3">
                            {/* <h6 className="text-gray-500 uppercase text-xs tracking-wider">
                                Actions
                            </h6> */}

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

                                {onDownload ? (
                                    <Button
                                        block
                                        variant="default"
                                        icon={<TbCloudDownload className="text-xl" />}
                                        onClick={onDownload}
                                        className="justify-start"
                                    >
                                        Download
                                    </Button>
                                ) : (
                                    <CSVLink
                                        filename={filename}
                                        data={cleanData}
                                        className="w-full"
                                    >
                                        <Button
                                            block
                                            variant="default"
                                            icon={<TbCloudDownload className="text-xl" />}
                                            className="justify-start"
                                        >
                                            Download
                                        </Button>
                                    </CSVLink>
                                )}
                            </div>

                            {onAddNew && (
                                <Button
                                    block
                                    variant="solid"
                                    icon={<IoMdAdd className="text-xl" />}
                                    onClick={() => {
                                        setDrawerIsOpen(false)
                                        onAddNew()
                                    }}
                                    className="justify-start"
                                >
                                    Add new
                                </Button>
                            )}
                        </div>

                        {/* 4. Filter Section */}
                        <div className="flex flex-col gap-3">
                            {/* <h6 className="text-gray-500 uppercase text-xs tracking-wider">
                                Filter
                            </h6> */}
                            <div onClick={() => setDrawerIsOpen(false)}>
                                <ReusableTableTableFilter columns={columns} swrKey={swrKey} />
                            </div>
                        </div>
                        {/* <hr className="border-gray-200 dark:border-gray-700" /> */}
                        {/* ------------------------------------------------------------------------------------- */}
                        <div className="flex gap-2">
                            {/* 5. Page Size */}
                            <div className="flex flex-col gap-3 w-full">
                                {/* <h6 className="text-gray-500 uppercase text-xs tracking-wider">
                                Page Size
                            </h6> */}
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

                        {/* <hr className="border-gray-200 dark:border-gray-700" /> */}

                        {/* <hr className="border-gray-200 dark:border-gray-700" /> */}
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
