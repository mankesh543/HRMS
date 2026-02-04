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
import { toast, Notification, Button } from '@/components/ui'
import { utils, writeFile } from 'xlsx'
import cloneDeep from 'lodash/cloneDeep'
import ReusableTableSearch from './components/ReusableTableSearch'
import Dialog from '@/components/ui/Dialog'
import { apiGetUploadStatus } from '@/services/UploadService'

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
    onUpload?: (file: File) => Promise<any> | any
    onDownload?: () => void
    onDelete?: (items: Entity[]) => Promise<any>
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

    const [confirmDownload, setConfirmDownload] = useState(false)

    const handleDownload = async () => {
        setConfirmDownload(true)
    }

    const executeDownload = async () => {
        setConfirmDownload(false)
        if (onDownload) {
            toast.push(
                <Notification title="Download Started" type="info">
                    The report is being generated in the background. You can continue your work.
                </Notification>
            )
            try {
                await onDownload()
                toast.push(
                    <Notification title="Download Ready" type="success">
                        The report has been generated successfully.
                    </Notification>
                )
            } catch (error) {
                console.error('Download error:', error)
                toast.push(<Notification title="Download failed" type="danger" />)
            }
            return
        }

        if (!fetchData) return
        setIsDownloading(true)
        toast.push(
            <Notification title="Report Generation" type="info">
                Gathering data... this may take a moment.
            </Notification>
        )
        try {
            const response = await fetchData({ ...tableData, ...filterData, pageIndex: 1, pageSize: 10000000 })
            const list = Array.isArray(response) ? response : response?.data?.data || response?.list || response?.data || []
            if (!list || list.length === 0) {
                toast.push(<Notification title="No data to download" type="warning" />)
                setIsDownloading(false)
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
                            newRow[header] = (val !== undefined && val !== null && val !== '') ? val : '-'
                        }
                    }
                })
                return newRow
            })
            const worksheet = utils.json_to_sheet(dataToExport)
            const workbook = utils.book_new()
            utils.book_append_sheet(workbook, worksheet, 'Data')
            writeFile(workbook, `${title?.toLowerCase().replace(/\s+/g, '-')}-list.xlsx`)
            toast.push(<Notification title="Download successful" type="success" />)
        } catch (error) {
            console.error('Export error:', error)
            toast.push(<Notification title="Download failed" type="danger" />)
        } finally {
            setIsDownloading(false)
        }
    }

    const [confirmUpload, setConfirmUpload] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)

    const pollUploadStatus = async (jobId: string) => {
        const startTime = Date.now()
        const timeoutMs = 15 * 60 * 1000

        const poll = async () => {
            try {
                const status = await apiGetUploadStatus(jobId)

                if (status.status === 'completed') {
                    mutate()
                    toast.push(
                        <Notification title="Upload Successful" type="success">
                            {selectedFile?.name || 'File'} has been uploaded successfully.
                        </Notification>
                    )
                    return
                }

                if (status.status === 'failed') {
                    toast.push(
                        <Notification title="Upload Failed" type="danger">
                            {status.message || 'Upload failed. Please check the file and try again.'}
                        </Notification>
                    )
                    return
                }

                if (Date.now() - startTime < timeoutMs) {
                    setTimeout(poll, 3000)
                } else {
                    toast.push(
                        <Notification title="Upload Timeout" type="warning">
                            Upload is taking longer than expected. Please check notifications later.
                        </Notification>
                    )
                }
            } catch (error) {
                toast.push(
                    <Notification title="Upload Status Error" type="danger">
                        Could not verify upload status. Please check notifications later.
                    </Notification>
                )
            }
        }

        poll()
    }

    const handleUploadClick = () => fileInputRef.current?.click()

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setSelectedFile(file)
        setConfirmUpload(true)
        e.target.value = ''
    }

    const executeUpload = async () => {
        setConfirmUpload(false)
        if (!selectedFile || !onUpload) return

        try {
            const result = await Promise.resolve(onUpload(selectedFile))

            if (result && typeof result === 'object' && 'isBackground' in result && (result as any).isBackground) {
                const jobId = (result as any).jobId
                toast.push(
                    <Notification title="Upload Started" type="info">
                        File is being processed in the background. Success will be shown once it completes.
                    </Notification>
                )
                if (jobId) {
                    pollUploadStatus(jobId)
                }
                return
            }
                toast.push(
                    <Notification title="Upload Queued" type="info">
                        Your file is being processed in the background. You can continue your work.
                    </Notification>
                )
                return
            }

            mutate()
            toast.push(
                <Notification title="Upload Successful" type="success">
                    {selectedFile.name} has been uploaded successfully.
                </Notification>
            )
        } catch (error) {
            console.error('Upload error:', error)
            toast.push(<Notification title="Upload failed" type="danger" />)
        } finally {
            setSelectedFile(null)
        }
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
                                columns={columns as any}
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

            <Dialog
                isOpen={confirmDownload}
                onClose={() => setConfirmDownload(false)}
                onRequestClose={() => setConfirmDownload(false)}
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
                            onClick={() => setConfirmDownload(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="solid"
                            onClick={executeDownload}
                        >
                            Download
                        </Button>
                    </div>
                </div>
            </Dialog>

            <Dialog
                isOpen={confirmUpload}
                onClose={() => setConfirmUpload(false)}
                onRequestClose={() => setConfirmUpload(false)}
            >
                <div className="flex flex-col h-full justify-between">
                    <h5 className="mb-4">Confirm Upload</h5>
                    <p>
                        Are you sure you want to upload <strong>{selectedFile?.name}</strong>?
                        The process will continue in the background.
                    </p>
                    <div className="text-right mt-6">
                        <Button
                            className="mr-2"
                            variant="default"
                            onClick={() => setConfirmUpload(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="solid"
                            onClick={executeUpload}
                        >
                            Upload
                        </Button>
                    </div>
                </div>
            </Dialog>
        </>
    )
}

export default ReusableTable
