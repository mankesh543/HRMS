import {
    useMemo,
    useRef,
    useEffect,
    useLayoutEffect,
    useState,
    useImperativeHandle,
} from 'react'
import classNames from 'classnames'
import Table from '@/components/ui/Table'
import Pagination from '@/components/ui/Pagination'
import Select from '@/components/ui/Select'
import Checkbox from '@/components/ui/Checkbox'
import TableRowSkeleton from './loaders/TableRowSkeleton'
import Loading from './Loading'
import FileNotFound from '@/assets/svg/FileNotFound'
import {
    useReactTable,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    flexRender,
    ColumnDef,
    ColumnSort,
    Row,
    CellContext,
} from '@tanstack/react-table'
import type { TableProps } from '@/components/ui/Table'
import type { SkeletonProps } from '@/components/ui/Skeleton'
import type { Ref, ChangeEvent, ReactNode } from 'react'
import type { CheckboxProps } from '@/components/ui/Checkbox'
import { HEADER_HEIGHT } from '@/constants/theme.constant'

export type OnSortParam = { order: 'asc' | 'desc' | ''; key: string | number }

type DataTableProps<T> = {
    columns: ColumnDef<T>[]
    customNoDataIcon?: ReactNode
    data?: unknown[]
    loading?: boolean
    noData?: boolean
    instanceId?: string
    onCheckBoxChange?: (checked: boolean, row: T) => void
    onIndeterminateCheckBoxChange?: (checked: boolean, rows: Row<T>[]) => void
    onPaginationChange?: (page: number) => void
    onSelectChange?: (num: number) => void
    onSort?: (sort: OnSortParam) => void
    pageSizes?: number[]
    selectable?: boolean
    skeletonAvatarColumns?: number[]
    skeletonAvatarProps?: SkeletonProps
    pagingData?: {
        total: number
        pageIndex: number
        pageSize: number
    }
    checkboxChecked?: (row: T) => boolean
    indeterminateCheckboxChecked?: (row: Row<T>[]) => boolean
    ref?: Ref<DataTableResetHandle | HTMLTableElement>
    stickyHeader?: boolean
    columnOrder?: string[]
} & TableProps

type CheckBoxChangeEvent = ChangeEvent<HTMLInputElement>

interface IndeterminateCheckboxProps extends Omit<CheckboxProps, 'onChange'> {
    onChange: (event: CheckBoxChangeEvent) => void
    indeterminate: boolean
    onCheckBoxChange?: (event: CheckBoxChangeEvent) => void
    onIndeterminateCheckBoxChange?: (event: CheckBoxChangeEvent) => void
}

const { Tr, Th, Td, THead, TBody, Sorter } = Table

const IndeterminateCheckbox = (props: IndeterminateCheckboxProps) => {
    const {
        indeterminate,
        onChange,
        onCheckBoxChange,
        onIndeterminateCheckBoxChange,
        ...rest
    } = props

    const ref = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (typeof indeterminate === 'boolean' && ref.current) {
            ref.current.indeterminate = !rest.checked && indeterminate
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ref, indeterminate])

    const handleChange = (e: CheckBoxChangeEvent) => {
        onChange(e)
        onCheckBoxChange?.(e)
        onIndeterminateCheckBoxChange?.(e)
    }

    return (
        <Checkbox
            ref={ref}
            className="mb-0"
            onChange={(_, e) => handleChange(e)}
            {...rest}
        />
    )
}

export type DataTableResetHandle = {
    resetSorting: () => void
    resetSelected: () => void
}

function DataTable<T>(props: DataTableProps<T>) {
    const {
        skeletonAvatarColumns,
        columns: columnsProp = [],
        data = [],
        customNoDataIcon,
        loading,
        noData,
        onCheckBoxChange,
        onIndeterminateCheckBoxChange,
        onPaginationChange,
        onSelectChange,
        onSort,
        pageSizes = [25, 100, 500, 1000],
        selectable = false,
        skeletonAvatarProps,
        columnOrder,
        pagingData = {
            total: 0,
            pageIndex: 1,
            pageSize: 25,
        },
        checkboxChecked,
        indeterminateCheckboxChecked,
        instanceId = 'data-table',
        stickyHeader,
        ref,
        ...rest
    } = props

    const { pageSize, pageIndex, total } = pagingData

    const [sorting, setSorting] = useState<ColumnSort[] | null>(null)
    const [rowSelection, setRowSelection] = useState({})
    const [internalColumnOrder, setInternalColumnOrder] = useState<string[]>(columnOrder || [])
    const [prevColumnOrder, setPrevColumnOrder] = useState<string[] | undefined>(columnOrder)

    if (columnOrder !== prevColumnOrder) {
        setPrevColumnOrder(columnOrder)
        setInternalColumnOrder(columnOrder || [])
    }

    const pageSizeOption = useMemo(
        () =>
            pageSizes.map((number) => ({
                value: number,
                label: `${number}`,
            })),
        [pageSizes],
    )

    useEffect(() => {
        if (Array.isArray(sorting)) {
            const sortOrder =
                sorting.length > 0 ? (sorting[0].desc ? 'desc' : 'asc') : ''
            const id = sorting.length > 0 ? sorting[0].id : ''
            onSort?.({ order: sortOrder, key: id })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sorting])

    const handleIndeterminateCheckBoxChange = (
        checked: boolean,
        rows: Row<T>[],
    ) => {
        if (!loading) {
            onIndeterminateCheckBoxChange?.(checked, rows)
        }
    }

    const handleCheckBoxChange = (checked: boolean, row: T) => {
        if (!loading) {
            onCheckBoxChange?.(checked, row)
        }
    }

    const finalColumns: ColumnDef<T>[] = useMemo(() => {
        const columns = columnsProp

        if (selectable) {
            return [
                {
                    id: 'select',
                    size: 50,
                    minSize: 50,
                    maxSize: 50,
                    header: ({ table }) => (
                        <IndeterminateCheckbox
                            checked={
                                indeterminateCheckboxChecked
                                    ? indeterminateCheckboxChecked(
                                        table.getRowModel().rows,
                                    )
                                    : table.getIsAllRowsSelected()
                            }
                            indeterminate={table.getIsSomeRowsSelected()}
                            onChange={table.getToggleAllRowsSelectedHandler()}
                            onIndeterminateCheckBoxChange={(e) => {
                                handleIndeterminateCheckBoxChange(
                                    e.target.checked,
                                    table.getRowModel().rows,
                                )
                            }}
                        />
                    ),
                    cell: ({ row }) => (
                        <IndeterminateCheckbox
                            checked={
                                checkboxChecked
                                    ? checkboxChecked(row.original)
                                    : row.getIsSelected()
                            }
                            disabled={!row.getCanSelect()}
                            indeterminate={row.getIsSomeSelected()}
                            onChange={row.getToggleSelectedHandler()}
                            onCheckBoxChange={(e) =>
                                handleCheckBoxChange(
                                    e.target.checked,
                                    row.original,
                                )
                            }
                        />
                    ),
                },
                ...columns,
            ]
        }
        return columns
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [columnsProp, selectable, loading, checkboxChecked])

    const table = useReactTable({
        data,
        // eslint-disable-next-line  @typescript-eslint/no-explicit-any
        columns: finalColumns as ColumnDef<unknown | object | any[], any>[],
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        manualPagination: true,
        manualSorting: true,
        onColumnOrderChange: setInternalColumnOrder,
        state: {
            sorting: sorting as ColumnSort[],
            rowSelection,
            columnOrder: internalColumnOrder,
        },
        onRowSelectionChange: setRowSelection,
        autoResetAll: true,
    })

    useEffect(() => {
        setRowSelection({})
    }, [data])

    const resetSorting = () => {
        table.resetSorting()
    }

    const resetSelected = () => {
        table.resetRowSelection(true)
    }

    useImperativeHandle(ref, () => ({
        resetSorting,
        resetSelected,
    }))

    const handlePaginationChange = (page: number) => {
        if (!loading) {
            resetSelected()
            onPaginationChange?.(page)
        }
    }

    const handleSelectChange = (value?: number) => {
        if (!loading) {
            onSelectChange?.(Number(value))
        }
    }

    const headerRef = useRef<HTMLDivElement>(null)
    const bodyRef = useRef<HTMLDivElement>(null)

    const columnContentWidths = useMemo(() => {
        const widths: Record<string, number> = {}
        const rows = table.getRowModel().rows.slice(0, 50)
        const visibleHeaders = table.getFlatHeaders().filter((h) => h.column.getIsVisible())

        visibleHeaders.forEach((header) => {
            const columnId = header.column.id
            const col = header.column

            // Don't auto-expand select or manual action columns excessively
            if (columnId === 'select' || columnId === 'action') {
                widths[columnId] = col.columnDef.size && col.columnDef.size !== 150
                    ? col.columnDef.size
                    : (columnId === 'select' ? 50 : 120)
                return
            }

            const headerText = typeof col.columnDef.header === 'string' ? col.columnDef.header : String(columnId)
            const headerLen = headerText.length

            // Bold uppercase headers take more space (~10px per char)
            const headerWidth = headerLen * 10

            const maxChars = rows.reduce((max, row) => {
                const val = row.getValue(columnId)
                let text = (typeof val === 'string' || typeof val === 'number') ? String(val) : ''
                if (text.length > 15 && !isNaN(Date.parse(text))) {
                    text = 'DD/MM/YYYY HH:MM:SS'
                }
                return Math.max(max, text.length)
            }, 0)

            const bodyWidth = maxChars * 8.5

            // Buffer and sorter space
            const paddingBuffer = 32
            const sorterSpace = col.getCanSort() ? 28 : 0
            const contentWidth = Math.max(headerWidth, bodyWidth) + paddingBuffer + sorterSpace

            // If explicit size is set, use it as minimum. Otherwise calculate from content
            const explicitSize = col.columnDef.size && col.columnDef.size !== 150 ? col.columnDef.size : null
            const calculatedWidth = Math.max(columnId === '#' || columnId === 'id' || columnId === 'row_index' ? 50 : 100, contentWidth)

            widths[columnId] = explicitSize ? Math.max(explicitSize, calculatedWidth) : calculatedWidth
        })
        return widths
    }, [table.getState().columnVisibility, table.getState().columnOrder, data])

    // Calculate total layout size with custom column overrides
    const calculateTableWidth = () => {
        const visibleColumnIds = table
            .getFlatHeaders()
            .filter((h) => h.column.getIsVisible())
            .map((h) => h.column.id)

        const totalWidth = visibleColumnIds.reduce(
            (acc: number, id: string) => acc + (columnContentWidths[id] || 0),
            0,
        )
        return totalWidth
    }

    // Ultra-smooth horizontal scroll sync for split-table architecture
    useLayoutEffect(() => {
        const bodyEl = bodyRef.current
        const headerEl = headerRef.current

        if (!bodyEl || !headerEl || !stickyHeader) return

        let frameId: number
        const handleScroll = () => {
            frameId = requestAnimationFrame(() => {
                headerEl.scrollLeft = bodyEl.scrollLeft
            })
        }

        bodyEl.addEventListener('scroll', handleScroll, { passive: true })
        return () => {
            bodyEl.removeEventListener('scroll', handleScroll)
            cancelAnimationFrame(frameId)
        }
    }, [stickyHeader, data])
    const renderColGroup = () => {
        const visibleHeaders = table
            .getFlatHeaders()
            .filter((h) => h.column.getIsVisible())

        return (
            <colgroup>
                {visibleHeaders.map((header) => (
                    <col
                        key={header.id}
                        style={{
                            width: columnContentWidths[header.column.id],
                        }}
                    />
                ))}
            </colgroup>
        )
    }

    const renderTableHeader = (isSticky = false) => (
        <THead className={classNames(isSticky && 'bg-white dark:bg-gray-800')}>
            {table.getHeaderGroups().map((headerGroup) => (
                <Tr key={headerGroup.id}>
                    {headerGroup.headers
                        .filter((header) => header.column.getIsVisible())
                        .map((header, headerIndex, allHeaders) => {
                            const isLastColumn = headerIndex === allHeaders.length - 1
                            return (
                                <Th
                                    key={header.id}
                                    colSpan={header.colSpan}
                                    className={classNames(
                                        "whitespace-nowrap p-0 border-b border-gray-300 dark:border-gray-700 font-bold text-xs uppercase tracking-wider bg-primary-subtle dark:bg-primary/20",
                                        header.column.getIsFirstColumn() && "rounded-tl-lg",
                                        isLastColumn && "rounded-tr-lg"
                                    )}
                                >
                                    {header.isPlaceholder ? null : (
                                        <div className={classNames(
                                            (header.column.id === '#' || header.column.id === 'row_index' || header.column.id === 'id') ? 'px-2' : 'px-4',
                                            'flex items-center gap-1 w-full min-h-[48px] box-border text-primary dark:text-blue-400',
                                            (header.column.id === '#' || header.column.id === 'row_index' || header.column.id === 'id') ? 'justify-center' : 'justify-start',
                                            header.column.id !== 'select' && header.column.id !== '#' && header.column.id !== 'row_index' && header.column.id !== 'id' && 'overflow-hidden',
                                            header.column.getCanSort() &&
                                            'cursor-pointer select-none',
                                            loading &&
                                            'pointer-events-none',
                                        )}
                                            onClick={header.column.getToggleSortingHandler()}
                                        >
                                            <div className={classNames('flex items-center gap-1 w-full', header.column.id !== 'select' && header.column.id !== '#' && header.column.id !== 'row_index' && header.column.id !== 'id' && 'overflow-hidden', (header.column.id === '#' || header.column.id === 'row_index' || header.column.id === 'id') && 'justify-center')}>
                                                {header.column.id === 'select' ? (
                                                    <div className="flex items-center justify-center w-full">
                                                        {flexRender(
                                                            header.column.columnDef.header,
                                                            header.getContext(),
                                                        )}
                                                    </div>
                                                ) : (
                                                    <>
                                                        <span className="whitespace-nowrap">
                                                            {flexRender(
                                                                header.column.columnDef.header,
                                                                header.getContext(),
                                                            )}
                                                        </span>
                                                        {header.column.getCanSort() && (
                                                            <Sorter
                                                                sort={header.column.getIsSorted()}
                                                            />
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </Th>
                            )
                        })}
                </Tr>
            ))}
        </THead>
    )

    return (
        <Loading loading={Boolean(loading && data.length !== 0)} type="cover">
            <div className="border border-gray-300 dark:border-gray-700 rounded-lg isolate relative">
                {stickyHeader && (
                    <div
                        ref={headerRef}
                        className="sticky top-[64px] z-30 overflow-hidden bg-white dark:bg-gray-800 rounded-t-lg"
                    >
                        <Table
                            {...rest}
                            className="table-fixed border-0 w-full"
                            overflow={false}
                            style={{
                                width: calculateTableWidth() > 0 ? `max(100%, ${calculateTableWidth()}px)` : '100%',
                            }}
                        >
                            {renderColGroup()}
                            {renderTableHeader(true)}
                        </Table>
                    </div>
                )}
                <div
                    ref={bodyRef}
                    className="overflow-x-auto relative rounded-b-lg"
                >
                    <Table
                        {...rest}
                        className="table-fixed border-0 w-full"
                        overflow={false}
                        style={{
                            width: calculateTableWidth() > 0 ? `max(100%, ${calculateTableWidth()}px)` : '100%',
                        }}
                    >
                        {renderColGroup()}
                        {!stickyHeader && renderTableHeader()}
                        {loading && data.length === 0 ? (
                            <TableRowSkeleton
                                columns={(finalColumns as Array<T>).length}
                                rows={pagingData.pageSize}
                                avatarInColumns={skeletonAvatarColumns}
                                avatarProps={skeletonAvatarProps}
                            />
                        ) : (
                            <TBody>
                                {noData ? (
                                    <Tr>
                                        <Td
                                            className="hover:bg-transparent"
                                            colSpan={
                                                table
                                                    .getFlatHeaders()
                                                    .filter((h) =>
                                                        h.column.getIsVisible(),
                                                    ).length
                                            }
                                        >
                                            <div className="flex flex-col items-center gap-4 py-10">
                                                {customNoDataIcon ? (
                                                    customNoDataIcon
                                                ) : (
                                                    <>
                                                        <FileNotFound />
                                                        <span className="font-semibold">
                                                            No record found!
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </Td>
                                    </Tr>
                                ) : (
                                    table
                                        .getRowModel()
                                        .rows.slice(0, pageSize)
                                        .map((row, index, allRows) => {
                                            const isLastRow = index === allRows.length - 1
                                            return (
                                                <Tr key={row.id}>
                                                    {row
                                                        .getVisibleCells()
                                                        .map((cell, cellIndex, allCells) => {
                                                            const isLastCell = cellIndex === allCells.length - 1
                                                            return (
                                                                <Td
                                                                    key={cell.id}
                                                                    className={classNames(
                                                                        'p-0 align-middle',
                                                                        !isLastRow && 'border-b border-gray-300 dark:border-gray-700',
                                                                        isLastRow && cellIndex === 0 && 'rounded-bl-lg',
                                                                        isLastRow && isLastCell && 'rounded-br-lg'
                                                                    )}
                                                                >
                                                                    <div
                                                                        className={classNames(
                                                                            (cell.column.id === '#' || cell.column.id === 'row_index' || cell.column.id === 'id') ? 'px-2' : 'px-4',
                                                                            "flex items-center gap-1 min-h-[48px] box-border font-medium text-[#666666] dark:text-gray-400 antialiased w-full",
                                                                            (cell.column.id === '#' || cell.column.id === 'row_index' || cell.column.id === 'id') ? 'justify-center' : 'justify-start',
                                                                            cell.column.id !== 'select' && cell.column.id !== '#' && cell.column.id !== 'row_index' && cell.column.id !== 'id' && cell.column.id !== 'action' && "overflow-hidden"
                                                                        )}
                                                                        title={cell.column.id !== 'select' ? String(cell.getValue() || '') : undefined}
                                                                    >
                                                                        <div className={classNames("flex items-center gap-1 w-full", cell.column.id !== 'select' && cell.column.id !== '#' && cell.column.id !== 'row_index' && cell.column.id !== 'id' && cell.column.id !== 'action' && "overflow-hidden", (cell.column.id === '#' || cell.column.id === 'row_index' || cell.column.id === 'id') && 'justify-center')}>
                                                                            {cell.column.id === 'select' ? (
                                                                                <div className="flex items-center justify-center w-full">
                                                                                    {flexRender(
                                                                                        cell.column.columnDef.cell,
                                                                                        cell.getContext(),
                                                                                    )}
                                                                                </div>
                                                                            ) : (
                                                                                <div className="whitespace-nowrap flex items-center">
                                                                                    {(() => {
                                                                                        const cellValue = cell.getValue()

                                                                                        // Check if value is empty
                                                                                        const isEmpty = cellValue === null || cellValue === undefined || cellValue === ''

                                                                                        // If cell has custom renderer
                                                                                        if (cell.column.columnDef.cell) {
                                                                                            const rendered = flexRender(
                                                                                                cell.column.columnDef.cell,
                                                                                                cell.getContext(),
                                                                                            )
                                                                                            // If custom renderer returns empty, show "-"
                                                                                            if (rendered === null || rendered === undefined || rendered === '') {
                                                                                                return <span>-</span>
                                                                                            }
                                                                                            return <>{rendered}</>
                                                                                        }

                                                                                        // No custom renderer, use direct value
                                                                                        if (isEmpty) {
                                                                                            return <span>-</span>
                                                                                        }

                                                                                        return <>{String(cellValue)}</>
                                                                                    })()}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </Td>
                                                            )
                                                        })}
                                                </Tr>
                                            )
                                        })
                                )}
                            </TBody>
                        )}
                    </Table>
                </div>
            </div>
            <div className="mt-4 flex items-center justify-end md:justify-between">
                <Pagination
                    pageSize={pageSize}
                    currentPage={pageIndex}
                    total={total}
                    onChange={handlePaginationChange}
                />
                <div className="hidden md:block w-20 sm:w-auto sm:min-w-[60px]">
                    <Select
                        instanceId={instanceId}
                        size="sm"
                        menuPlacement="top"
                        isSearchable={false}
                        value={pageSizeOption.filter(
                            (option) => option.value === pageSize,
                        )}
                        options={pageSizeOption}
                        onChange={(option) => handleSelectChange(option?.value)}
                    />
                </div>
            </div>
        </Loading >
    )
}

export type { ColumnDef, Row, CellContext }
export default DataTable
