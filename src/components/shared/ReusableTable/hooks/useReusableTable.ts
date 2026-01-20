import { apiGetCustomersList } from '@/services/CustomersService'
import useSWR from 'swr'
import { useReusableTableStore } from '../store/ReusableTableStore'
import type { GetReusableTableResponse } from '../types'
import type { TableQueries } from '@/@types/common'

export default function useReusableTable(
    fetchData: any,
    swrKey: string,
) {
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
        [swrKey, { ...tableData, ...filterData }],
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        ([_, params]) =>
            fetchData(params as any),
        {
            revalidateOnFocus: false,
        },
    )

    const entityList = Array.isArray(data)
        ? data
        : (data?.data?.data || data?.list || data?.data || [])

    const entityListTotal = Array.isArray(data)
        ? data.length
        : (data?.data?.meta?.total || data?.total || data?.meta?.total || 0)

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
