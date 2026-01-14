import React, { useState, useMemo } from 'react'
import Button from '@/components/ui/Button'
import Dialog from '@/components/ui/Dialog'
import Checkbox from '@/components/ui/Checkbox'
import Input from '@/components/ui/Input'
import { PiTextColumnsThin } from 'react-icons/pi'
import type { ColumnDef } from '@/components/shared/DataTable'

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
    const [tempVisibleColumns, setTempVisibleColumns] = useState<string[]>(visibleColumns)
    const [searchTerm, setSearchTerm] = useState('')

    const openDialog = () => {
        setTempVisibleColumns(visibleColumns)
        setSearchTerm('')
        setIsOpen(true)
    }

    const onDialogClose = () => {
        setIsOpen(false)
    }

    const onApply = () => {
        onColumnChange(tempVisibleColumns)
        setIsOpen(false)
    }

    const onReset = () => {
        const allIds = columns.map(getColumnId).filter(Boolean) as string[]
        setTempVisibleColumns(allIds)
    }

    const filteredColumns = useMemo(() => {
        return columns.filter(col => {
            const header = getColumnHeader(col).toLowerCase()
            return header.includes(searchTerm.toLowerCase())
        })
    }, [columns, searchTerm])

    return (
        <>
            <Button
                icon={<PiTextColumnsThin className="text-xl" />}
                onClick={() => openDialog()}
                className='w-full sm:w-fit'
            >
                Columns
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
                        <Checkbox.Group
                            vertical
                            value={tempVisibleColumns}
                            onChange={(vals) => setTempVisibleColumns(vals as string[])}
                            className='w-full'
                        >
                            {filteredColumns.map((col) => {
                                const id = getColumnId(col)
                                if (!id) return null

                                return (
                                    <Checkbox
                                        key={id}
                                        value={id}
                                        className="justify-between flex-row-reverse heading-text mb-4"
                                    >
                                        <span className="font-semibold text-gray-700">{getColumnHeader(col)}</span>
                                    </Checkbox>
                                )
                            })}
                        </Checkbox.Group>
                        {filteredColumns.length === 0 && (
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
