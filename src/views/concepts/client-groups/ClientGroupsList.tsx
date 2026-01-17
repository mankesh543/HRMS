import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Container from '@/components/shared/Container'
import AdaptiveCard from '@/components/shared/AdaptiveCard'
import DataTable from '@/components/shared/DataTable'
import ColumnSelector from '@/components/shared/ColumnSelector'
import Button from '@/components/ui/Button'
import Dialog from '@/components/ui/Dialog'
import Input from '@/components/ui/Input'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import { TbUpload, TbTrash, TbPlus, TbSearch } from 'react-icons/tb'
import { clientGroupColumns } from './columns'
import {
    apiGetClientGroups,
    apiDeleteClientGroup,
    apiBulkDeleteClientGroups,
    apiUploadClientGroupsExcel,
    type ClientGroup,
    type ClientGroupListParams,
} from '@/services/ClientGroupService'
import { CONCEPTS_PREFIX_PATH } from '@/constants/route.constant'

const ClientGroupsList = () => {
    const navigate = useNavigate()
    const fileInputRef = useRef<HTMLInputElement>(null)

    /* ========== STATE MANAGEMENT ========== */
    const [data, setData] = useState<ClientGroup[]>([])
    const [loading, setLoading] = useState(false)
    const [totalCount, setTotalCount] = useState(0)
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedRows, setSelectedRows] = useState<ClientGroup[]>([])

    // Delete confirmation dialog
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [itemToDelete, setItemToDelete] = useState<ClientGroup | null>(null)

    // Bulk delete confirmation dialog
    const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false)

    /* ========== DATA FETCHING ========== */
    const fetchClientGroups = useCallback(async () => {
        setLoading(true)
        try {
            const params: ClientGroupListParams = {
                page: currentPage,
                limit: pageSize,
            }

            if (searchTerm) {
                params.search = searchTerm
            }

            const response = await apiGetClientGroups(params)
            setData(response.data)
            setTotalCount(response.meta.total)
        } catch (error: any) {
            toast.push(
                <Notification type="danger" title="Error">
                    {error?.response?.data?.message || 'Failed to fetch client groups'}
                </Notification>,
                { placement: 'top-center' }
            )
        } finally {
            setLoading(false)
        }
    }, [currentPage, pageSize, searchTerm])

    useEffect(() => {
        fetchClientGroups()
    }, [fetchClientGroups])

    /* ========== COLUMN CONFIGURATION ========== */
    const allColumns = useMemo(
        () =>
            clientGroupColumns({
                onEdit: (row: ClientGroup) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/client-groups/edit/${row.id}`)
                },
                onView: (row: ClientGroup) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/client-groups/view/${row.id}`)
                },
                onCopy: (row: ClientGroup) => {
                    navigate(`${CONCEPTS_PREFIX_PATH}/client-groups/create`, {
                        state: { copyFrom: row }
                    })
                },
                onDelete: (row: ClientGroup) => {
                    setItemToDelete(row)
                    setDeleteDialogOpen(true)
                },
            }),
        [navigate],
    )

    const [visibleColumns, setVisibleColumns] = useState<string[]>(() =>
        allColumns
            .map((col) => col.id || (col as any).accessorKey)
            .filter(Boolean),
    )

    const filteredColumns = useMemo(
        () =>
            allColumns.filter((col) => {
                const id = col.id || (col as any).accessorKey
                return !id || visibleColumns.includes(id)
            }),
        [allColumns, visibleColumns],
    )

    /* ========== DELETE HANDLERS ========== */
    const handleDelete = async () => {
        if (!itemToDelete) return

        try {
            await apiDeleteClientGroup(itemToDelete.id)

            toast.push(
                <Notification type="success" title="Success">
                    Client group deleted successfully
                </Notification>,
                { placement: 'top-center' }
            )

            setDeleteDialogOpen(false)
            setItemToDelete(null)

            // Immediate local update for snappiness
            setData(prev => prev.filter(item => item.id !== itemToDelete.id))
            setSelectedRows(prev => prev.filter(item => item.id !== itemToDelete.id))

            fetchClientGroups()
        } catch (error: any) {
            toast.push(
                <Notification type="danger" title="Error">
                    {error?.response?.data?.message || 'Failed to delete client group'}
                </Notification>,
                { placement: 'top-center' }
            )
        }
    }

    const handleBulkDelete = async () => {
        if (selectedRows.length === 0) return

        try {
            const ids = selectedRows.map(row => row.id)
            const response = await apiBulkDeleteClientGroups({ ids })

            toast.push(
                <Notification type="success" title="Success">
                    {response.success} client group(s) deleted successfully
                    {response.failed > 0 && ` (${response.failed} failed)`}
                </Notification>,
                { placement: 'top-center' }
            )

            setBulkDeleteDialogOpen(false)
            setSelectedRows([])
            fetchClientGroups()
        } catch (error: any) {
            toast.push(
                <Notification type="danger" title="Error">
                    {error?.response?.data?.message || 'Failed to delete client groups'}
                </Notification>,
                { placement: 'top-center' }
            )
        }
    }

    /* ========== EXCEL UPLOAD HANDLER ========== */
    const handleExcelUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        // Validate file type
        const allowedTypes = [
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/csv'
        ]

        if (!allowedTypes.includes(file.type)) {
            toast.push(
                <Notification type="warning" title="Invalid File">
                    Please upload a valid Excel file (.xlsx, .xls, .csv)
                </Notification>,
                { placement: 'top-center' }
            )
            return
        }

        try {
            setLoading(true)
            const response = await apiUploadClientGroupsExcel(file)

            if (response.failed > 0 && response.success === 0) {
                toast.push(
                    <Notification type="danger" title="Upload Failed">
                        {response.failed} record(s) failed to upload. Please check the file format.
                    </Notification>,
                    { placement: 'top-center' }
                )
            } else if (response.failed > 0) {
                toast.push(
                    <Notification type="warning" title="Partial Success">
                        {response.success} created, but {response.failed} failed. Check errors.
                    </Notification>,
                    { placement: 'top-center' }
                )
            } else {
                toast.push(
                    <Notification type="success" title="Upload Successful">
                        {response.success} client group(s) created successfully
                    </Notification>,
                    { placement: 'top-center' }
                )
            }

            // Refresh the table and jump to page 1 to see new data
            setCurrentPage(1)
            fetchClientGroups()
        } catch (error: any) {
            toast.push(
                <Notification type="danger" title="Upload Failed">
                    {error?.response?.data?.message || 'Failed to upload Excel file'}
                </Notification>,
                { placement: 'top-center' }
            )
        } finally {
            setLoading(false)
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }

    /* ========== ROW SELECTION HANDLERS ========== */
    const handleRowSelect = (checked: boolean, row: ClientGroup) => {
        if (checked) {
            setSelectedRows([...selectedRows, row])
        } else {
            setSelectedRows(selectedRows.filter(r => r.id !== row.id))
        }
    }

    const handleAllRowSelect = (checked: boolean, rows: any[]) => {
        if (checked) {
            const allRows = rows.map(row => row.original)
            setSelectedRows(allRows)
        } else {
            setSelectedRows([])
        }
    }

    return (
        <>
            <Container>
                <AdaptiveCard>
                    <div className="flex flex-col gap-4">
                        {/* Header */}
                        <div className="flex flex-row items-center justify-between gap-2">
                            <h3 className="truncate min-w-0">Client Groups</h3>
                            <div className="flex items-center gap-2">
                                <Button
                                    size="sm"
                                    variant="solid"
                                    icon={<TbPlus />}
                                    onClick={() => navigate(`${CONCEPTS_PREFIX_PATH}/client-groups/create`)}
                                >
                                    Add New
                                </Button>
                            </div>
                        </div>

                        {/* Action Tools */}
                        <div className="flex items-center justify-between gap-2">
                            {/* Search */}
                            <div className="flex-1 max-w-md">
                                <Input
                                    placeholder="Search client groups..."
                                    prefix={<TbSearch className="text-lg" />}
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value)
                                        setCurrentPage(1)
                                    }}
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Bulk Delete Button */}
                                {selectedRows.length > 0 && (
                                    <Button
                                        size="sm"
                                        variant="solid"
                                        color="red-600"
                                        icon={<TbTrash />}
                                        onClick={() => setBulkDeleteDialogOpen(true)}
                                    >
                                        Delete ({selectedRows.length})
                                    </Button>
                                )}

                                {/* Excel Upload Button */}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".xlsx,.xls,.csv"
                                    onChange={handleExcelUpload}
                                    className="hidden"
                                />
                                <Button
                                    size="sm"
                                    variant="solid"
                                    icon={<TbUpload />}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    Upload Excel
                                </Button>

                                {/* Column Selector */}
                                <ColumnSelector
                                    columns={allColumns}
                                    visibleColumns={visibleColumns}
                                    onColumnChange={setVisibleColumns}
                                />
                            </div>
                        </div>

                        {/* Data Table */}
                        <DataTable
                            selectable
                            columns={filteredColumns}
                            data={data}
                            noData={!loading && data.length === 0}
                            loading={loading}
                            pagingData={{
                                total: totalCount,
                                pageIndex: currentPage,
                                pageSize: pageSize,
                            }}
                            checkboxChecked={(row) =>
                                selectedRows.some(
                                    (selected) => selected.id === row.id,
                                )
                            }
                            onPaginationChange={(page: number) => setCurrentPage(page)}
                            onSelectChange={(size: number) => {
                                setPageSize(size)
                                setCurrentPage(1)
                            }}
                            onCheckBoxChange={handleRowSelect}
                            onIndeterminateCheckBoxChange={handleAllRowSelect}
                            stickyHeader
                        />
                    </div>
                </AdaptiveCard>
            </Container>

            {/* Delete Confirmation Dialog */}
            <Dialog
                isOpen={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                onRequestClose={() => setDeleteDialogOpen(false)}
            >
                <h5 className="mb-4">Delete Client Group</h5>
                <p>
                    Are you sure you want to delete <strong>{itemToDelete?.groupName}</strong>?
                    This action cannot be undone.
                </p>
                <div className="text-right mt-6">
                    <Button
                        size="sm"
                        className="ltr:mr-2 rtl:ml-2"
                        variant="plain"
                        onClick={() => setDeleteDialogOpen(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        size="sm"
                        variant="solid"
                        onClick={handleDelete}
                    >
                        Delete
                    </Button>
                </div>
            </Dialog>

            {/* Bulk Delete Confirmation Dialog */}
            <Dialog
                isOpen={bulkDeleteDialogOpen}
                onClose={() => setBulkDeleteDialogOpen(false)}
                onRequestClose={() => setBulkDeleteDialogOpen(false)}
            >
                <h5 className="mb-4">Delete Multiple Client Groups</h5>
                <p>
                    Are you sure you want to delete <strong>{selectedRows.length}</strong> client group(s)?
                    This action cannot be undone.
                </p>
                <div className="text-right mt-6">
                    <Button
                        size="sm"
                        className="ltr:mr-2 rtl:ml-2"
                        variant="plain"
                        onClick={() => setBulkDeleteDialogOpen(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        size="sm"
                        variant="solid"
                        onClick={handleBulkDelete}
                    >
                        Delete All
                    </Button>
                </div>
            </Dialog>
        </>
    )
}

export default ClientGroupsList
