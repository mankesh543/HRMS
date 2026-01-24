import useSWR from 'swr'
import { useEffect, useRef } from 'react'
import { useReusableTableStore, initialFilterData, initialTableData } from '../store/ReusableTableStore'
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
        refreshCount,
        setViewTitle,
    } = useReusableTableStore((state) => state)

    useEffect(() => {
        // Reset store state whenever the swrKey changes (i.e. navigating between different list views)
        setFilterData(initialFilterData)
        setTableData(initialTableData)
        setSelectAllCustomer([])
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [swrKey])

    const { data, error, isLoading, mutate } = useSWR(
        [swrKey, { ...tableData, ...filterData }, refreshCount],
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
        setViewTitle,
    }
}
