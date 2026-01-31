import { create } from 'zustand'
import type { TableQueries } from '@/@types/common'
import type { Entity, Filter } from '../types'

export const initialTableData: TableQueries = {
    pageIndex: 1,
    pageSize: 25,
    query: '',
    sort: {
        order: '',
        key: '',
    },
}

export const initialFilterData = {} as Filter

export type reusableTableState = {
    tableData: TableQueries
    filterData: Filter
    viewTitle: string
    lastSwrKey: string
    selectedCustomer: Partial<Entity>[]
    refreshCount: number
}

type reusableTableAction = {
    setFilterData: (payload: Filter) => void
    setTableData: (payload: TableQueries) => void
    setViewTitle: (title: string) => void
    setLastSwrKey: (key: string) => void
    setSelectedCustomer: (checked: boolean, customer: Entity) => void
    setSelectAllCustomer: (customer: Entity[]) => void
    triggerRefresh: () => void
    resetTable: () => void
}

const initialState: reusableTableState = {
    tableData: initialTableData,
    filterData: initialFilterData,
    viewTitle: 'All Tasks',
    lastSwrKey: '',
    selectedCustomer: [],
    refreshCount: 0,
}

export const useReusableTableStore = create<
    reusableTableState & reusableTableAction
>((set) => ({
    ...initialState,
    setFilterData: (payload) => set(() => ({ filterData: payload })),
    setTableData: (payload) => set(() => ({ tableData: payload })),
    setViewTitle: (title) => set(() => ({ viewTitle: title })),
    setLastSwrKey: (key) => set(() => ({ lastSwrKey: key })),
    triggerRefresh: () => set((state) => ({ refreshCount: state.refreshCount + 1 })),
    resetTable: () => set(() => ({
        tableData: initialTableData,
        filterData: initialFilterData,
        viewTitle: '',
        lastSwrKey: '',
        selectedCustomer: []
    })),
    setSelectedCustomer: (checked, row) =>
        set((state) => {
            const prevData = state.selectedCustomer
            if (checked) {
                return { selectedCustomer: [...prevData, ...[row]] }
            } else {
                if (
                    prevData.some((prevCustomer) => row.id === prevCustomer.id)
                ) {
                    return {
                        selectedCustomer: prevData.filter(
                            (prevCustomer) => prevCustomer.id !== row.id,
                        ),
                    }
                }
                return { selectedCustomer: prevData }
            }
        }),
    setSelectAllCustomer: (row) => set(() => ({ selectedCustomer: row })),
}))
