import AdaptiveCard from '@/components/shared/AdaptiveCard'
import Container from '@/components/shared/Container'
import ReusableTableTable from './components/ReusableTableTable'
import ReusableTableActionTools from './components/ReusableTableActionTools'
import ReusableTableTableTools from './components/ReusableTableTableTools'
import ReusableTableSelected from './components/ReusableTableSelected'
import type { ColumnDef } from '@/components/shared/DataTable'
import { ReactNode, useState, useRef, ChangeEvent } from 'react'
import type { Entity } from './types'
import { useReusableTableStore } from './store/ReusableTableStore'
import MobileToolbar from './components/MobileToolbar'
import useReusableTable from './hooks/useReusableTable'
import { toast, Notification } from '@/components/ui'
import { utils, writeFile } from 'xlsx'
import cloneDeep from 'lodash/cloneDeep'
import ReusableTableSearch from './components/ReusableTableSearch'
import Dialog from '@/components/ui/Dialog'

const ReusableTable = <T,>({
    title,
    columns,
    filterColumns,
    onAddNew,
    actionTools,
    fetchData,
    swrKey,
    onUpload,
    onDownload,
    onDelete,
    sideFilter,
    onReset,
    permissionModule,
}: {
    title: string
    columns: ColumnDef<T>[]
    filterColumns?: ColumnDef<T>[]
    onAddNew?: () => void
    actionTools?: ReactNode
    fetchData?: any
    swrKey?: string
    onUpload?: (file: File) => void
    onDownload?: () => void
    onDelete?: (items: Entity[]) => Promise<void>
    sideFilter?: (onClose: () => void, currentFilters: any) => ReactNode
    onReset?: () => void
    permissionModule?: string
}) => {
    const { viewTitle } = useReusableTableStore()
    const [toolbarOpen, setToolbarOpen] = useState(false)
    const {
        mutate,
        tableData,
        setTableData,
        filterData,
        triggerRefresh,
    } = useReusableTable(fetchData, swrKey || 'default-table')

    const [filterIsOpen, setFilterIsOpen] = useState(false)
    const fileInputRef = useRef<HTMLInputElement | null>(null)
    const [isDownloading, setIsDownloading] = useState(false)

    const handleSearchChange = (val: string) => {
        const newTableData = cloneDeep(tableData)
        newTableData.query = val
        newTableData.pageIndex = 1
        setTableData(newTableData)
    }

    const handleDownload = async () => {
        if (onDownload) {
            onDownload()
            return
        }
        if (!fetchData) return
        setIsDownloading(true)
        try {
            const response = await fetchData({ ...tableData, ...filterData, pageIndex: 1, pageSize: 10000000 })
            const list = Array.isArray(response) ? response : response?.data?.data || response?.list || response?.data || []
            if (!list || list.length === 0) {
                toast.push(<Notification title="No data to download" type="warning" />)
                return
            }
            const dataToExport = list.map((row: any, index: number) => {
                const newRow: any = {}
                newRow['#'] = index + 1
                columns?.forEach((col: any) => {
                    const header = (col as any).header
                    if (typeof header === 'string' && header !== '#' && header !== 'Action') {
                        const key = (col as any).accessorKey || (col as any).id
                        if (key) {
                            const val = key.split('.').reduce((acc: any, part: any) => acc && acc[part] !== undefined ? acc[part] : undefined, row)
                            newRow[header] = val !== undefined && val !== null ? val : '-'
                        }
                    }
                })
                return newRow
            })
            const worksheet = utils.json_to_sheet(dataToExport)
            const workbook = utils.book_new()
            utils.book_append_sheet(workbook, worksheet, 'Data')
            writeFile(workbook, `${title?.toLowerCase().replace(/\s+/g, '-')}-list.xlsx`)
        } catch (error) {
            toast.push(<Notification title="Download failed" type="danger" />)
        } finally {
            setIsDownloading(false)
        }
    }

    const handleUploadClick = () => fileInputRef.current?.click()

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file && onUpload) {
            Promise.resolve(onUpload(file)).then(() => mutate())
        }
        e.target.value = ''
    }

    const handlePageSizeChange = (val: number) => {
        const newTableData = cloneDeep(tableData)
        newTableData.pageSize = val
        newTableData.pageIndex = 1
        setTableData(newTableData)
    }

    return (
        <>
            <Container>
                <AdaptiveCard>
                    <div className="flex flex-col gap-3 md:gap-4">
                        <div className="relative flex flex-row items-center justify-between gap-2">
                            <h3 className="truncate min-w-0">{viewTitle || title}</h3>
                            <ReusableTableActionTools
                                title={title}
                                onAddNew={onAddNew}
                                actionTools={actionTools}
                                onUpload={onUpload}
                                onDownload={onDownload}
                                columns={(filterColumns || columns) as any}
                                fetchData={fetchData}
                                swrKey={swrKey}
                                onMenuClick={() => setToolbarOpen(!toolbarOpen)}
                                isMenuOpen={toolbarOpen}
                                onDelete={onDelete}
                                permissionModule={permissionModule}
                            />
                        </div>

                        <MobileToolbar
                            isOpen={toolbarOpen}
                            onUploadClick={handleUploadClick}
                            onDownloadClick={handleDownload}
                            onAddNew={onAddNew}
                            onRefresh={() => {
                                triggerRefresh()
                                setToolbarOpen(false)
                            }}
                            isDownloading={isDownloading}
                            pageSize={tableData.pageSize || 25}
                            onPageSizeChange={handlePageSizeChange}
                            actionTools={actionTools}
                            renderSearch={() => (
                                <ReusableTableSearch
                                    value={tableData.query}
                                    onInputChange={handleSearchChange}
                                />
                            )}
                            hasFilter={!!sideFilter}
                            onFilterClick={() => {
                                setFilterIsOpen(true)
                                setToolbarOpen(false)
                            }}
                            permissionModule={permissionModule}
                        />

                        {sideFilter && (
                            <Dialog
                                isOpen={filterIsOpen}
                                onClose={() => setFilterIsOpen(false)}
                                onRequestClose={() => setFilterIsOpen(false)}
                                width={500}
                            >
                                <div className="p-0">
                                    {typeof sideFilter === 'function' ? sideFilter(() => setFilterIsOpen(false), filterData) : sideFilter}
                                </div>
                            </Dialog>
                        )}

                        <input ref={fileInputRef} type="file" accept=".csv, .xlsx, .xls" hidden onChange={handleFileChange} />
                        <div className="hidden md:block">
                            <ReusableTableTableTools
                                actionTools={actionTools}
                                columns={(filterColumns || columns) as any}
                                swrKey={swrKey}
                                sideFilter={sideFilter}
                                onReset={onReset}
                            />
                        </div>
                        <ReusableTableTable
                            columns={columns as any}
                            fetchData={fetchData}
                            swrKey={swrKey}
                        />
                    </div>
                </AdaptiveCard>
            </Container>
            <ReusableTableSelected onDelete={onDelete} swrKey={swrKey} fetchData={fetchData} />
        </>
    )
}

export default ReusableTable
