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
    } = useReusableTable(fetchData, swrKey)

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
        setSelectedCustomer(checked, row)
    }

    const handleAllRowSelect = (
        checked: boolean,
        rows: Row<EntityRow>[],
    ) => {
        if (checked) {
            const originalRows = rows.map((row) => row.original)
            setSelectAllCustomer(originalRows)
        } else {
            setSelectAllCustomer([])
        }
    }

    return (
        <DataTable
            selectable
            columns={columns}
            data={entityList}
            noData={!isLoading && entityList.length === 0}
            loading={isLoading}
            pagingData={{
                total: entityListTotal,
                pageIndex: tableData.pageIndex as number,
                pageSize: tableData.pageSize as number,
            }}
            checkboxChecked={(row) =>
                selectedCustomer.some(
                    (selected) => selected.id === (row as any).id,
                )
            }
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
