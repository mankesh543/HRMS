import React, { useState, useMemo } from 'react'
import Button from '@/components/ui/Button'
import Dialog from '@/components/ui/Dialog'
import Checkbox from '@/components/ui/Checkbox'
import Input from '@/components/ui/Input'
import { PiTextColumnsBold } from 'react-icons/pi'
import { MdDragIndicator } from 'react-icons/md'
import type { ColumnDef } from '@/components/shared/DataTable'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { createPortal } from 'react-dom'
import classNames from 'classnames'
import StrictModeDroppable from './StrictModeDroppable'

type ColumnSelectorProps<T> = {
    columns: ColumnDef<T>[]
    visibleColumns: string[]
    onColumnChange: (visibleColumns: string[]) => void
}

const getColumnId = (column: ColumnDef<any>) => {
    return column.id || (column as any).accessorKey
}

const getColumnHeader = (column: ColumnDef<any>) => {
    if (typeof column.header === 'string') {
        return column.header
    }
    return getColumnId(column) || 'Unnamed Column'
}

const ColumnSelector = <T,>({
    columns,
    visibleColumns,
    onColumnChange,
}: ColumnSelectorProps<T>) => {
    const [dialogIsOpen, setIsOpen] = useState(false)
    const [orderedColumns, setOrderedColumns] = useState<string[]>([])
    const [checkedColumns, setCheckedColumns] = useState<string[]>(visibleColumns)
    const [searchTerm, setSearchTerm] = useState('')

    const openDialog = () => {
        // Initialize orderedColumns based on visibleColumns order, then remaining columns
        const allIds = columns.map(getColumnId).filter(Boolean) as string[]
        const visibleSet = new Set(visibleColumns)

        // Items in visibleColumns order
        const initialOrder = [...visibleColumns]

        // Append remaining items from columns (original order)
        allIds.forEach(id => {
            if (!visibleSet.has(id)) {
                initialOrder.push(id)
            }
        })

        // Filter out any IDs that might be in visibleColumns but not in columns (stale data)
        const validIds = new Set(allIds)
        const paramCleanedOrder = initialOrder.filter(id => validIds.has(id))

        // Make sure we caught everything (double check)
        const includedIds = new Set(paramCleanedOrder)
        allIds.forEach(id => {
            if (!includedIds.has(id)) paramCleanedOrder.push(id)
        })

        setOrderedColumns(paramCleanedOrder)
        setCheckedColumns(visibleColumns)
        setSearchTerm('')
        setIsOpen(true)
    }

    const onDialogClose = () => {
        setIsOpen(false)
    }

    const onApply = () => {
        // Return visible columns sorted by the current orderedColumns state
        const newVisible = orderedColumns.filter(id => checkedColumns.includes(id))
        onColumnChange(newVisible)
        setIsOpen(false)
    }

    const onReset = () => {
        const allIds = columns.map(getColumnId).filter(Boolean) as string[]
        setOrderedColumns(allIds)
        setCheckedColumns(allIds)
    }

    const handleToggle = (id: string, checked: boolean) => {
        if (checked) {
            setCheckedColumns(prev => [...prev, id])
        } else {
            setCheckedColumns(prev => prev.filter(c => c !== id))
        }
    }

    const onDragEnd = (result: DropResult) => {
        if (!result.destination) return

        const items = Array.from(orderedColumns)
        const [reorderedItem] = items.splice(result.source.index, 1)
        items.splice(result.destination.index, 0, reorderedItem)

        setOrderedColumns(items)
    }

    const displayColumns = useMemo(() => {
        if (searchTerm) {
            // When searching, we show filtered results. We can still try to respect orderedColumns order.
            return orderedColumns
                .map(id => columns.find(c => getColumnId(c) === id))
                .filter(col => {
                    if (!col) return false
                    const header = getColumnHeader(col).toLowerCase()
                    return header.includes(searchTerm.toLowerCase())
                }) as ColumnDef<T>[]
        }

        // When not searching, return all columns in order
        return orderedColumns
            .map(id => columns.find(c => getColumnId(c) === id))
            .filter(Boolean) as ColumnDef<T>[]
    }, [orderedColumns, columns, searchTerm])

    return (
        <>
            <Button
                icon={<PiTextColumnsBold className="text-xl" />}
                onClick={() => openDialog()}
                className='w-full md:p-3'
            >
            </Button>
            <Dialog
                isOpen={dialogIsOpen}
                onClose={onDialogClose}
                onRequestClose={onDialogClose}
            >
                <div className="flex flex-col h-full">
                    <h4 className="mb-4">Select Columns</h4>

                    <div className="mb-6">
                        <p className="font-semibold mb-2 text-gray-500 uppercase text-xs tracking-wider">Search Columns</p>
                        <Input
                            placeholder="Search column name..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <p className="font-semibold mb-4 text-gray-500 uppercase text-xs tracking-wider">Column List</p>

                    <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {searchTerm ? (
                            // Search Mode - No Drag and Drop
                            <div className="flex flex-col gap-3">
                                {displayColumns.map((col) => {
                                    const id = getColumnId(col)
                                    if (!id) return null
                                    const isChecked = checkedColumns.includes(id)

                                    return (
                                        <div
                                            key={id}
                                            className="flex items-center justify-between p-2 rounded-md bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                        >
                                            <span className="font-semibold text-gray-700 dark:text-gray-200">{getColumnHeader(col)}</span>
                                            <Checkbox
                                                checked={isChecked}
                                                onChange={(checked) => handleToggle(id, checked)}
                                                className="mb-0"
                                            />
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            // Drag and Drop Mode
                            <DragDropContext onDragEnd={onDragEnd}>
                                <StrictModeDroppable droppableId="columns-list">
                                    {(provided) => (
                                        <div
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            className="flex flex-col gap-2"
                                        >
                                            {displayColumns.map((col, index) => {
                                                const id = getColumnId(col)
                                                if (!id) return null
                                                const isChecked = checkedColumns.includes(id)

                                                return (
                                                    <Draggable key={id} draggableId={id} index={index}>
                                                        {(provided, snapshot) => {
                                                            const draggingElement = (
                                                                <div
                                                                    ref={provided.innerRef}
                                                                    {...provided.draggableProps}
                                                                    className={classNames(
                                                                        'flex items-center justify-between p-2 rounded-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700',
                                                                        snapshot.isDragging && 'shadow-xl ring-2 ring-primary bg-primary-subtle dark:bg-primary/20 z-[9999]'
                                                                    )}
                                                                    style={{
                                                                        ...provided.draggableProps.style,
                                                                        // Fix for jumping out of container
                                                                        left: snapshot.isDragging ? ((provided.draggableProps.style as any)?.left ?? 0) : undefined,
                                                                        top: snapshot.isDragging ? ((provided.draggableProps.style as any)?.top ?? 0) : undefined,
                                                                    }}
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <div
                                                                            {...provided.dragHandleProps}
                                                                            className="cursor-grab text-gray-400 hover:text-gray-600 active:cursor-grabbing"
                                                                        >
                                                                            <MdDragIndicator className="text-xl" />
                                                                        </div>
                                                                        <span className="font-semibold text-gray-700 dark:text-gray-200 select-none">
                                                                            {getColumnHeader(col)}
                                                                        </span>
                                                                    </div>
                                                                    <Checkbox
                                                                        checked={isChecked}
                                                                        onChange={(checked) => handleToggle(id, checked)}
                                                                        className="mb-0"
                                                                    />
                                                                </div>
                                                            );

                                                            if (snapshot.isDragging) {
                                                                return createPortal(draggingElement, document.body);
                                                            }

                                                            return draggingElement;
                                                        }}
                                                    </Draggable>
                                                )
                                            })}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </StrictModeDroppable>
                            </DragDropContext>
                        )}

                        {displayColumns.length === 0 && (
                            <div className="text-center py-4 text-gray-400">
                                No columns found matching "{searchTerm}"
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end items-center gap-2 mt-6">
                        <Button type="button" onClick={onReset}>
                            Reset
                        </Button>
                        <Button type="button" variant="solid" onClick={onApply}>
                            Apply
                        </Button>
                    </div>
                </div>
            </Dialog>
        </>
    )
}

export default ColumnSelector
