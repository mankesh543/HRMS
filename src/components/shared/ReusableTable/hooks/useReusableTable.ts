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
        triggerRefresh,
    } = useReusableTableStore((state) => state)

    useEffect(() => {
        const { lastSwrKey } = useReusableTableStore.getState()

        if (lastSwrKey !== swrKey) {
            // Only reset if navigating to a DIFFERENT entity table
            setFilterData(initialFilterData)
            setTableData(initialTableData)
            // No need to reset viewTitle here as it's handled by ReusableTable component logic or store manually
            setSelectAllCustomer([])
            useReusableTableStore.setState({ lastSwrKey: swrKey })
        }
    }, [swrKey, setFilterData, setTableData, setSelectAllCustomer])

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
        triggerRefresh,
    }
}
