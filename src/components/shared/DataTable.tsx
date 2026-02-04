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
    disableSelectAll?: boolean
} & TableProps

type CheckBoxChangeEvent = ChangeEvent<HTMLInputElement>

interface IndeterminateCheckboxProps extends Omit<CheckboxProps, 'onChange'> {
    onChange: (event: CheckBoxChangeEvent) => void
    indeterminate: boolean
    onCheckBoxChange?: (event: CheckBoxChangeEvent) => void
    onIndeterminateCheckBoxChange?: (event: CheckBoxChangeEvent) => void
}

const { Tr, Th, Td, THead, TBody, Sorter } = Table

const getNodeText = (node: ReactNode): string => {
    if (node === null || node === undefined || typeof node === 'boolean') {
        return ''
    }
    if (typeof node === 'string' || typeof node === 'number') {
        return String(node)
    }
    if (Array.isArray(node)) {
        return node.map(getNodeText).join('')
    }
    if (typeof node === 'object' && node && 'props' in node) {
        return getNodeText((node as { props?: { children?: ReactNode } }).props?.children)
    }
    return ''
}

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
        disableSelectAll = false,
        ...rest
    } = props

    const { pageSize, pageIndex, total } = pagingData

    const [sorting, setSorting] = useState<ColumnSort[]>([])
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
                        !disableSelectAll ? (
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
                        ) : null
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
    }, [columnsProp, selectable, loading, checkboxChecked, disableSelectAll])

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
        onSortingChange: setSorting,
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

    const isEmptyState = Boolean(noData && !loading)

    const headerRef = useRef<HTMLDivElement>(null)
    const bodyRef = useRef<HTMLDivElement>(null)
    const [containerWidth, setContainerWidth] = useState(0)
    const [measuredColumnWidths, setMeasuredColumnWidths] = useState<Record<string, number>>({})

    const visibleColumnIds = useMemo(
        () =>
            table
                .getFlatHeaders()
                .filter((h) => h.column.getIsVisible())
                .map((h) => h.column.id),
        [table.getState().columnVisibility, table.getState().columnOrder],
    )

    const fallbackColumnWidths = useMemo(() => {
        const widths: Record<string, number> = {}
        const rows = table.getRowModel().rows
        const visibleHeaders = table
            .getFlatHeaders()
            .filter((h) => h.column.getIsVisible())

        const maxCharsByColumn: Record<string, number> = {}
        visibleHeaders.forEach((header) => {
            maxCharsByColumn[header.column.id] = 0
        })

        rows.forEach((row) => {
            row.getVisibleCells().forEach((cell) => {
                const columnId = cell.column.id
                if (!(columnId in maxCharsByColumn)) return

                let text = ''
                const rawValue = cell.getValue()

                if (
                    typeof rawValue === 'string' ||
                    typeof rawValue === 'number' ||
                    typeof rawValue === 'boolean'
                ) {
                    text = String(rawValue)
                } else if (rawValue !== null && rawValue !== undefined) {
                    if (cell.column.columnDef.cell) {
                        const rendered = flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                        )
                        text = getNodeText(rendered)
                    } else {
                        text = String(rawValue)
                    }
                } else if (cell.column.columnDef.cell) {
                    const rendered = flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                    )
                    text = getNodeText(rendered)
                }

                maxCharsByColumn[columnId] = Math.max(
                    maxCharsByColumn[columnId],
                    text.length,
                )
            })
        })

        visibleHeaders.forEach((header) => {
            const columnId = header.column.id
            const col = header.column

            const headerText =
                typeof col.columnDef.header === 'string'
                    ? col.columnDef.header
                    : String(columnId)
            const headerLen = headerText.length

            // Bold uppercase headers take more space (~10px per char)
            const headerWidth = headerLen * 10

            const maxChars = maxCharsByColumn[columnId] || 0
            const bodyWidth = maxChars * 8.5

            // Buffer and sorter space
            const paddingBuffer = 32
            const sorterSpace = col.getCanSort() ? 28 : 0
            const contentWidth =
                Math.max(headerWidth, bodyWidth) + paddingBuffer + sorterSpace

            widths[columnId] = contentWidth
        })
        return widths
    }, [table.getState().columnVisibility, table.getState().columnOrder, data])

    const baseColumnWidths =
        Object.keys(measuredColumnWidths).length > 0
            ? measuredColumnWidths
            : fallbackColumnWidths

    const columnContentWidths = useMemo(() => {
        if (!containerWidth || visibleColumnIds.length === 0) {
            return baseColumnWidths
        }

        const total = visibleColumnIds.reduce(
            (acc, id) => acc + (baseColumnWidths[id] || 0),
            0,
        )

        if (total <= 0 || total >= containerWidth) {
            return baseColumnWidths
        }

        const scale = containerWidth / total
        const scaled: Record<string, number> = {}
        let scaledTotal = 0

        visibleColumnIds.forEach((id) => {
            const width = baseColumnWidths[id] || 0
            const next = Math.floor(width * scale)
            scaled[id] = next
            scaledTotal += next
        })

        const diff = Math.round(containerWidth - scaledTotal)
        if (diff !== 0 && visibleColumnIds.length > 0) {
            const lastId = visibleColumnIds[visibleColumnIds.length - 1]
            scaled[lastId] = Math.max(0, (scaled[lastId] || 0) + diff)
        }

        return scaled
    }, [baseColumnWidths, containerWidth, visibleColumnIds])

    // Calculate total layout size with custom column overrides
    const calculateTableWidth = () => {
        const totalWidth = visibleColumnIds.reduce(
            (acc: number, id: string) => acc + (columnContentWidths[id] || 0),
            0,
        )
        return totalWidth
    }

    useLayoutEffect(() => {
        const bodyEl = bodyRef.current
        if (!bodyEl) return

        const updateWidth = () => {
            const next = Math.floor(bodyEl.getBoundingClientRect().width)
            setContainerWidth((prev) => (prev === next ? prev : next))
        }

        updateWidth()

        if (typeof ResizeObserver !== 'undefined') {
            const observer = new ResizeObserver(() => updateWidth())
            observer.observe(bodyEl)
            return () => observer.disconnect()
        }

        const handleResize = () => updateWidth()
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [table.getState().columnVisibility, table.getState().columnOrder, stickyHeader])

    useLayoutEffect(() => {
        const bodyEl = bodyRef.current
        if (!bodyEl) return

        if (isEmptyState) return

        const bodyTable = bodyEl.querySelector('table')
        if (!bodyTable) return

        const headerTable = headerRef.current?.querySelector('table') || null

        if (visibleColumnIds.length === 0) return

        const widths: Record<string, number> = {}
        visibleColumnIds.forEach((id) => {
            widths[id] = 0
        })

        const measureCell = (cell: HTMLElement, columnId: string) => {
            if (!columnId) return
            const style = window.getComputedStyle(cell)
            const padding =
                parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
            const inner = cell.firstElementChild as HTMLElement | null
            const contentWidth = inner
                ? inner.getBoundingClientRect().width
                : Math.max(0, cell.scrollWidth - padding)
            const totalWidth = Math.ceil(contentWidth + padding + 2)
            if (totalWidth > (widths[columnId] || 0)) {
                widths[columnId] = totalWidth
            }
        }

        if (headerTable) {
            const headerRow = headerTable.querySelector('thead tr')
            if (headerRow) {
                const headerCells = Array.from(
                    headerRow.children,
                ) as HTMLElement[]
                headerCells.forEach((cell, index) => {
                    const columnId =
                        cell.dataset.colId || visibleColumnIds[index] || ''
                    measureCell(cell, columnId)
                })
            }
        }

        const bodyRows = Array.from(
            bodyTable.querySelectorAll('tbody tr'),
        ) as HTMLElement[]

        bodyRows.forEach((row) => {
            const cells = Array.from(row.children) as HTMLElement[]
            cells.forEach((cell, index) => {
                const columnId =
                    cell.dataset.colId || visibleColumnIds[index] || ''
                measureCell(cell, columnId)
            })
        })

        visibleColumnIds.forEach((id) => {
            if (!widths[id] || widths[id] <= 0) {
                widths[id] = fallbackColumnWidths[id] || 0
            }
        })

        setMeasuredColumnWidths((prev) => {
            const prevKeys = Object.keys(prev)
            if (prevKeys.length !== visibleColumnIds.length) return widths
            for (const id of visibleColumnIds) {
                if (prev[id] !== widths[id]) return widths
            }
            return prev
        })
    }, [
        data,
        pageSize,
        table.getState().columnVisibility,
        table.getState().columnOrder,
        stickyHeader,
        fallbackColumnWidths,
        visibleColumnIds,
        isEmptyState,
    ])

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
                {visibleHeaders.map((header) => {
                    const width = columnContentWidths[header.column.id]
                    return (
                        <col
                            key={header.id}
                            style={{
                                width,
                                minWidth: width,
                                maxWidth: width,
                            }}
                        />
                    )
                })}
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
                            const isCompactCell =
                                header.column.id === '#' ||
                                header.column.id === 'row_index' ||
                                header.column.id === 'id'
                            const isCenterCell =
                                isCompactCell || header.column.id === 'select'
                            return (
                                <Th
                                    key={header.id}
                                    colSpan={header.colSpan}
                                    data-col-id={header.column.id}
                                    className={classNames(
                                        'whitespace-nowrap border-b border-gray-300 dark:border-gray-700 font-bold text-xs uppercase tracking-wider bg-primary-subtle dark:bg-primary/20 py-0',
                                        isCompactCell ? 'px-2' : 'px-4',
                                        isCenterCell && 'text-center',
                                        header.column.getIsFirstColumn() &&
                                        'rounded-tl-lg',
                                        isLastColumn && 'rounded-tr-lg',
                                    )}
                                >
                                    {header.isPlaceholder ? null : (
                                        <div
                                            className={classNames(
                                                'inline-flex items-center gap-1 min-h-[48px] box-border text-primary dark:text-blue-400',
                                                header.column.getCanSort() &&
                                                'cursor-pointer select-none',
                                                loading && 'pointer-events-none',
                                            )}
                                            onClick={header.column.getToggleSortingHandler()}
                                        >
                                            {header.column.id === 'select' ? (
                                                <span className="inline-flex items-center justify-center">
                                                    {flexRender(
                                                        header.column
                                                            .columnDef.header,
                                                        header.getContext(),
                                                    )}
                                                </span>
                                            ) : (
                                                <>
                                                    <span className="whitespace-nowrap">
                                                        {flexRender(
                                                            header.column
                                                                .columnDef
                                                                .header,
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
                                    )}
                                </Th>
                            )
                        })}
                </Tr>
            ))}
        </THead>
    )

    const tableWidth = calculateTableWidth()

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
                            className="table-fixed border-0 min-w-0"
                            overflow={false}
                            style={{
                                width: tableWidth > 0 ? `${tableWidth}px` : 'auto',
                                minWidth: tableWidth > 0 ? `${tableWidth}px` : undefined,
                                maxWidth: tableWidth > 0 ? `${tableWidth}px` : undefined,
                                tableLayout: 'fixed',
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
                        className="table-fixed border-0 min-w-0"
                        overflow={false}
                        style={{
                            width: tableWidth > 0 ? `${tableWidth}px` : 'auto',
                            minWidth: tableWidth > 0 ? `${tableWidth}px` : undefined,
                            maxWidth: tableWidth > 0 ? `${tableWidth}px` : undefined,
                            tableLayout: 'fixed',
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
                                                            const isCompactCell =
                                                                cell.column.id === '#' ||
                                                                cell.column.id === 'row_index' ||
                                                                cell.column.id === 'id'
                                                            const isCenterCell =
                                                                isCompactCell ||
                                                                cell.column.id === 'select'
                                                            return (
                                                                <Td
                                                                    key={cell.id}
                                                                    data-col-id={cell.column.id}
                                                                    className={classNames(
                                                                        'align-middle py-0',
                                                                        isCompactCell ? 'px-2' : 'px-4',
                                                                        isCenterCell && 'text-center',
                                                                        !isLastRow && 'border-b border-gray-300 dark:border-gray-700',
                                                                        isLastRow && cellIndex === 0 && 'rounded-bl-lg',
                                                                        isLastRow && isLastCell && 'rounded-br-lg'
                                                                    )}
                                                                >
                                                                    <div
                                                                        className={classNames(
                                                                            'inline-flex items-center gap-1 min-h-[48px] box-border font-medium text-gray-500 dark:text-gray-400 antialiased'
                                                                        )}
                                                                        title={cell.column.id !== 'select' ? String(cell.getValue() || '') : undefined}
                                                                    >
                                                                        {cell.column.id === 'select' ? (
                                                                            <span className="inline-flex items-center justify-center">
                                                                                {flexRender(
                                                                                    cell.column.columnDef.cell,
                                                                                    cell.getContext(),
                                                                                )}
                                                                            </span>
                                                                        ) : (
                                                                            <span className="inline-flex items-center whitespace-nowrap">
                                                                                {(() => {
                                                                                    const cellValue = cell.getValue()

                                                                                    // Check if value is empty
                                                                                    const isEmpty =
                                                                                        cellValue === null ||
                                                                                        cellValue === undefined ||
                                                                                        cellValue === ''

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
                                                                            </span>
                                                                        )}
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
