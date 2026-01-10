import { apiGetCustomersList } from '@/services/CustomersService'
import useSWR from 'swr'
import { useEntityListStore } from '../store/EntityListStore'
import type { GetEntityListResponse } from '../types'
import type { TableQueries } from '@/@types/common'

export default function UseEntityList() {
    const {
        tableData,
        filterData,
        setTableData,
        selectedCustomer,
        setSelectedCustomer,
        setSelectAllCustomer,
        setFilterData,
    } = useEntityListStore((state) => state)

    const { data, error, isLoading, mutate } = useSWR(
        ['/api/customers', { ...tableData, ...filterData }],
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        ([_, params]) =>
            apiGetCustomersList<GetEntityListResponse, TableQueries>(params),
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
