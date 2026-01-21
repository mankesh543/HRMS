import { useNavigate } from 'react-router'
import { CSVLink } from 'react-csv'
import Papa, { ParseResult } from 'papaparse'
import { ReactNode, useRef, ChangeEvent, useState, useMemo } from 'react'
import { IoMdAdd } from 'react-icons/io'
import Button from '@/components/ui/Button'
import Select from '@/components/ui/Select'
import cloneDeep from 'lodash/cloneDeep'
import ReusableTableTableFilter from './ReusableTableTableFilter'
import Dropdown from '@/components/ui/Dropdown'
import Drawer from '@/components/ui/Drawer'
import { GoMultiSelect } from "react-icons/go";
import { TbCloudDownload, TbCloudUpload, TbMenu2, TbFilter } from 'react-icons/tb'
import useReusableTable from '../hooks/useReusableTable'
import Dialog from '@/components/ui/Dialog'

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
    title?: string,
    onAddNew?: () => void,
    actionTools?: ReactNode,
    onUpload?: (file: File) => void,
    onDownload?: () => void,
    columns?: any[],
    fetchData?: any,
    swrKey?: string,
    sideFilter?: (onClose: () => void) => ReactNode,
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
    const [filterIsOpen, setFilterIsOpen] = useState(false)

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

    return (
        <div className="flex gap-3">
            {/* ===== DESKTOP (md and up) ===== */}
            <div className="hidden md:flex gap-3">
                <Dropdown
                    trigger="click"
                    title="Bulk Action"
                    renderTitle={<Button variant="default" icon={<GoMultiSelect />}>Bulk Action &#9660;</Button>}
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

                        <div className="flex flex-col gap-3">
                            <div onClick={() => setDrawerIsOpen(false)}>
                                {sideFilter ? (
                                    <Button
                                        block
                                        variant="default"
                                        icon={<TbFilter />}
                                        onClick={() => {
                                            setDrawerIsOpen(false)
                                            // Trigger the same dialog logic? 
                                            // For simplicity, I'll just let the TableTools button handle it on mobile.
                                            // Or I can add a local state here too.
                                            setFilterIsOpen(true)
                                        }}
                                        className="justify-start"
                                    >
                                        Filter
                                    </Button>
                                ) : (
                                    <ReusableTableTableFilter columns={columns} swrKey={swrKey} />
                                )}
                            </div>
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

            <Dialog
                isOpen={filterIsOpen}
                onClose={() => setFilterIsOpen(false)}
                onRequestClose={() => setFilterIsOpen(false)}
                width={500}
            >
                <div className="p-0">
                    {typeof sideFilter === 'function' ? sideFilter(() => setFilterIsOpen(false)) : sideFilter}
                </div>
            </Dialog>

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
