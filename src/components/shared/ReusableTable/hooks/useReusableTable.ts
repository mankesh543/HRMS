import { apiGetCustomersList } from '@/services/CustomersService'
import useSWR from 'swr'
import { useReusableTableStore } from '../store/ReusableTableStore'
import type { GetReusableTableResponse } from '../types'
import type { TableQueries } from '@/@types/common'

export default function UseReusableTable() {
    const {
        tableData,
        filterData,
        setTableData,
        selectedCustomer,
        setSelectedCustomer,
        setSelectAllCustomer,
        setFilterData,
    } = useReusableTableStore((state) => state)

    const { data, error, isLoading, mutate } = useSWR(
        ['/api/customers', { ...tableData, ...filterData }],
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        ([_, params]) =>
            apiGetCustomersList<GetReusableTableResponse, TableQueries>(params),
        {
            revalidateOnFocus: false,
        },
    )

    const entityList = data?.list || []

    const entityListTotal = data?.total || 0

    return {
        entityList,
        entityListTotal,
        error,
        isLoading,
        tableData,
        filterData,
        mutate,
        setTableData,
        selectedCustomer,
        setSelectedCustomer,
        setSelectAllCustomer,
        setFilterData,
    }
}
