import { useMemo } from 'react'
import DataTable from '@/components/shared/DataTable'
import cloneDeep from 'lodash/cloneDeep'
import useReusableTable from '../hooks/useReusableTable'
import type { ColumnDef, OnSortParam, Row } from '@/components/shared/DataTable'
import type { TableQueries } from '@/@types/common'

/**
 * Generic row type
 * any ❌ allowed nahi tha isliye unknown use kiya
 */
type EntityRow = Record<string, unknown>

const ReusableTableTable = ({
    columns,
    fetchData,
    swrKey,
}: {
    columns: ColumnDef<EntityRow>[]
    fetchData?: any
    swrKey?: string
}) => {
    const {
        entityList,
        entityListTotal,
        tableData,
        isLoading,
        setTableData,
        setSelectAllCustomer,
        setSelectedCustomer,
        selectedCustomer,
    } = useReusableTable(fetchData, swrKey || 'default-table')

    const handleSetTableData = (data: TableQueries) => {
        setTableData(data)
        if (selectedCustomer.length > 0) {
            setSelectAllCustomer([])
        }
    }

    const handlePaginationChange = (page: number) => {
        const newTableData = cloneDeep(tableData)
        newTableData.pageIndex = page
        handleSetTableData(newTableData)
    }

    const handleSelectChange = (value: number) => {
        const newTableData = cloneDeep(tableData)
        newTableData.pageSize = Number(value)
        newTableData.pageIndex = 1
        handleSetTableData(newTableData)
    }

    const handleSort = (sort: OnSortParam) => {
        const newTableData = cloneDeep(tableData)
        newTableData.sort = sort
        handleSetTableData(newTableData)
    }

    const handleRowSelect = (checked: boolean, row: EntityRow) => {
        setSelectedCustomer(checked, row as any)
    }

    const handleAllRowSelect = (
        checked: boolean,
        rows: Row<EntityRow>[],
    ) => {
        if (checked) {
            const originalRows = rows.map((row) => row.original)
            setSelectAllCustomer(originalRows as any)
        } else {
            setSelectAllCustomer([])
        }
    }

    const finalColumns = useMemo(() => {
        return columns.map((col) => {
            if (col.header === '#' || col.id === 'row_index') {
                return {
                    ...col,
                    size: 50,
                    minSize: 50,
                    maxSize: 50,
                    cell: (props: any) => {
                        const { pageIndex, pageSize } = tableData
                        return (
                            <span className="font-medium px-1 inline-flex items-center">
                                {((pageIndex as number) - 1) * (pageSize as number) +
                                    props.row.index +
                                    1}
                            </span>
                        )
                    },
                }
            }
            return col
        })
    }, [columns, tableData])

    const columnOrder = useMemo(() => {
        const order = finalColumns.map(c => c.id || (c as any).accessorKey)
        return ['select', ...order]
    }, [finalColumns])

    const tableKey = useMemo(() => {
        return finalColumns.map(c => c.id || (c as any).accessorKey).join(',')
    }, [finalColumns])

    return (
        <DataTable
            key={tableKey}
            selectable
            columnOrder={columnOrder}
            columns={finalColumns as any}
            data={entityList}
            noData={!isLoading && entityList.length === 0}
            loading={isLoading}
            pagingData={{
                total: entityListTotal,
                pageIndex: tableData.pageIndex as number,
                pageSize: tableData.pageSize as number,
            }}
            checkboxChecked={(row) => {
                const rowId = (row as any).id || (row as any)._id
                if (!rowId) {
                    console.warn('[ReusableTable] Row missing ID:', row)
                    return false
                }
                return selectedCustomer.some(
                    (selected) => {
                        const selectedId = (selected as any).id || (selected as any)._id
                        return selectedId === rowId
                    }
                )
            }}
            onPaginationChange={handlePaginationChange}
            onSelectChange={handleSelectChange}
            onSort={handleSort}
            onCheckBoxChange={handleRowSelect}
            onIndeterminateCheckBoxChange={handleAllRowSelect}
            stickyHeader
        />
    )
}

export default ReusableTableTable
